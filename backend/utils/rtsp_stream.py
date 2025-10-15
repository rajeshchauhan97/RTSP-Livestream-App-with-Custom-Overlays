import subprocess
import os
import signal
import logging
from threading import Thread
import time

class RTSPConverter:
    def __init__(self, output_dir="frontend/public/streams"):
        self.output_dir = output_dir
        self.process = None
        self.current_stream = None
        
        # Create output directory if it doesn't exist
        os.makedirs(output_dir, exist_ok=True)
    
    def start_conversion(self, rtsp_url, stream_name="live"):
        """Start converting RTSP to HLS"""
        try:
            # Stop any existing conversion
            self.stop_conversion()
            
            # HLS output paths
            hls_playlist = os.path.join(self.output_dir, f"{stream_name}.m3u8")
            segment_pattern = os.path.join(self.output_dir, f"{stream_name}_%03d.ts")
            
            # FFmpeg command for RTSP to HLS conversion
            ffmpeg_cmd = [
                'ffmpeg',
                '-i', rtsp_url,
                '-c', 'copy',  # Copy without re-encoding
                '-f', 'hls',
                '-hls_time', '2',
                '-hls_list_size', '5',
                '-hls_flags', 'delete_segments',
                '-hls_segment_filename', segment_pattern,
                hls_playlist
            ]
            
            # Start FFmpeg process
            self.process = subprocess.Popen(
                ffmpeg_cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                preexec_fn=os.setsid if os.name != 'nt' else None
            )
            
            self.current_stream = rtsp_url
            
            # Start monitoring thread
            monitor_thread = Thread(target=self._monitor_process)
            monitor_thread.daemon = True
            monitor_thread.start()
            
            return {
                "success": True,
                "hls_url": f"/streams/{stream_name}.m3u8",
                "message": "RTSP to HLS conversion started"
            }
            
        except Exception as e:
            logging.error(f"Error starting RTSP conversion: {e}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def stop_conversion(self):
        """Stop the current conversion process"""
        if self.process:
            try:
                if os.name == 'nt':
                    self.process.terminate()
                else:
                    os.killpg(os.getpgid(self.process.pid), signal.SIGTERM)
                self.process.wait(timeout=5)
            except:
                self.process.kill()
            finally:
                self.process = None
                self.current_stream = None
    
    def _monitor_process(self):
        """Monitor the FFmpeg process"""
        try:
            stdout, stderr = self.process.communicate(timeout=1)
            if self.process.returncode != 0:
                logging.error(f"FFmpeg process error: {stderr.decode()}")
        except subprocess.TimeoutExpired:
            # Process is still running (this is normal)
            pass
    
    def get_status(self):
        """Get current conversion status"""
        return {
            "is_running": self.process is not None and self.process.poll() is None,
            "current_stream": self.current_stream,
            "hls_url": f"/streams/live.m3u8" if self.current_stream else None
        }

# Global converter instance
rtsp_converter = RTSPConverter()