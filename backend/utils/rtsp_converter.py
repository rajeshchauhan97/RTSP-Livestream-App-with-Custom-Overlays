import subprocess
import os
import threading
import time
from datetime import datetime

class RTSPConverter:
    def __init__(self):
        self.active_conversions = {}
        self.hls_output_dir = "hls_streams"
        
        # Create HLS output directory
        if not os.path.exists(self.hls_output_dir):
            os.makedirs(self.hls_output_dir)

    def convert_rtsp_to_hls(self, rtsp_url, stream_id):
        """
        Convert RTSP stream to HLS format for browser compatibility
        """
        try:
            # Generate unique stream ID based on URL
            if not stream_id:
                stream_id = f"stream_{hash(rtsp_url) % 10000}"
            
            hls_output_path = os.path.join(self.hls_output_dir, f"{stream_id}.m3u8")
            segment_pattern = os.path.join(self.hls_output_dir, f"{stream_id}_%03d.ts")
            
            print(f"🔄 Starting RTSP to HLS conversion for: {rtsp_url}")
            print(f"📁 Output: {hls_output_path}")
            
            # FFmpeg command to convert RTSP to HLS
            ffmpeg_cmd = [
                'ffmpeg',
                '-i', rtsp_url,
                '-c:v', 'libx264',
                '-c:a', 'aac',
                '-strict', 'experimental',
                '-f', 'hls',
                '-hls_time', '4',           # Segment length in seconds
                '-hls_list_size', '6',      # Number of segments in playlist
                '-hls_wrap', '10',          # Wrap segments after this number
                '-hls_segment_filename', segment_pattern,
                hls_output_path
            ]
            
            process = subprocess.Popen(
                ffmpeg_cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                stdin=subprocess.PIPE
            )
            
            self.active_conversions[stream_id] = {
                'process': process,
                'rtsp_url': rtsp_url,
                'hls_url': f"/hls/{stream_id}.m3u8",
                'started_at': datetime.now(),
                'output_path': hls_output_path
            }
            
            # Start monitoring thread
            monitor_thread = threading.Thread(
                target=self._monitor_process,
                args=(stream_id, process)
            )
            monitor_thread.daemon = True
            monitor_thread.start()
            
            # Wait a bit for the first segment to generate
            time.sleep(5)
            
            # Check if HLS file was created
            if os.path.exists(hls_output_path):
                return {
                    'success': True,
                    'stream_id': stream_id,
                    'hls_url': f"http://localhost:5000/hls/{stream_id}.m3u8",
                    'message': 'RTSP to HLS conversion started successfully'
                }
            else:
                return {
                    'success': False,
                    'error': 'HLS file not generated. Check RTSP stream availability.'
                }
            
        except Exception as e:
            print(f"❌ Error starting RTSP conversion: {e}")
            return {
                'success': False,
                'error': str(e)
            }

    def _monitor_process(self, stream_id, process):
        """Monitor FFmpeg process and clean up if it fails"""
        try:
            # Wait a bit to see if process starts successfully
            time.sleep(3)
            
            # Check if process is still running
            if process.poll() is not None:
                # Process ended
                stdout, stderr = process.communicate()
                error_output = stderr.decode() if stderr else "Unknown error"
                print(f"❌ FFmpeg process ended for {stream_id}: {error_output}")
                
                if stream_id in self.active_conversions:
                    del self.active_conversions[stream_id]
            else:
                print(f"✅ FFmpeg process running for {stream_id}")
                
        except Exception as e:
            print(f"❌ Error monitoring process {stream_id}: {e}")
            if stream_id in self.active_conversions:
                del self.active_conversions[stream_id]

    def stop_conversion(self, stream_id):
        """Stop RTSP to HLS conversion"""
        if stream_id in self.active_conversions:
            process = self.active_conversions[stream_id]['process']
            print(f"🛑 Stopping conversion for: {stream_id}")
            
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
            
            # Clean up files
            output_path = self.active_conversions[stream_id]['output_path']
            try:
                if os.path.exists(output_path):
                    os.remove(output_path)
                # Remove segment files
                base_name = output_path.replace('.m3u8', '')
                for file in os.listdir(self.hls_output_dir):
                    if file.startswith(os.path.basename(base_name)):
                        os.remove(os.path.join(self.hls_output_dir, file))
            except Exception as e:
                print(f"⚠️ Error cleaning up files: {e}")
            
            del self.active_conversions[stream_id]
            return True
        return False

    def get_active_conversions(self):
        """Get list of active conversions"""
        return self.active_conversions

    def get_conversion_status(self, stream_id):
        """Get status of a specific conversion"""
        if stream_id in self.active_conversions:
            process = self.active_conversions[stream_id]['process']
            is_running = process.poll() is None
            return {
                'running': is_running,
                'started_at': self.active_conversions[stream_id]['started_at'].isoformat(),
                'rtsp_url': self.active_conversions[stream_id]['rtsp_url']
            }
        return None

# Global instance
rtsp_converter = RTSPConverter()