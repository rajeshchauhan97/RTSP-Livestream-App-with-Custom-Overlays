import os
import uuid
import subprocess
import signal
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import threading
import time

# -----------------------------
# Load environment variables
# -----------------------------
load_dotenv()

# Flask app initialization
app = Flask(__name__)
CORS(app)

# -----------------------------
# MongoDB Connection
# -----------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/livestream_app")
client = MongoClient(MONGO_URI)
db = client["livestream_app"]
app.db = db

# -----------------------------
# Stream Management
# -----------------------------
HLS_DIR = os.path.join(os.getcwd(), "hls_streams")
os.makedirs(HLS_DIR, exist_ok=True)

# Track active FFmpeg processes
active_streams = {}

class StreamConverter:
    def __init__(self):
        self.processes = {}
    
    def start_conversion(self, rtsp_url, stream_id):
        """Start RTSP to HLS conversion"""
        output_dir = os.path.join(HLS_DIR, stream_id)
        os.makedirs(output_dir, exist_ok=True)
        hls_path = os.path.join(output_dir, "index.m3u8")
        
        cmd = [
            "ffmpeg",
            "-rtsp_transport", "tcp",
            "-i", rtsp_url,
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-tune", "zerolatency",
            "-c:a", "aac",
            "-f", "hls",
            "-hls_time", "2",
            "-hls_list_size", "5",
            "-hls_flags", "delete_segments+append_list",
            hls_path
        ]
        
        try:
            process = subprocess.Popen(
                cmd, 
                stdout=subprocess.PIPE, 
                stderr=subprocess.PIPE,
                preexec_fn=os.setsid if os.name != 'nt' else None
            )
            
            self.processes[stream_id] = {
                'process': process,
                'rtsp_url': rtsp_url,
                'start_time': time.time(),
                'output_dir': output_dir
            }
            
            # Monitor process in background
            threading.Thread(target=self._monitor_process, args=(stream_id,), daemon=True).start()
            
            return True
        except Exception as e:
            print(f"Error starting FFmpeg: {e}")
            return False
    
    def stop_conversion(self, stream_id):
        """Stop a specific stream conversion"""
        if stream_id in self.processes:
            process_info = self.processes[stream_id]
            try:
                if os.name == 'nt':
                    process_info['process'].terminate()
                else:
                    os.killpg(os.getpgid(process_info['process'].pid), signal.SIGTERM)
                process_info['process'].wait(timeout=5)
            except:
                process_info['process'].kill()
            finally:
                del self.processes[stream_id]
                # Optional: Clean up HLS files
                # import shutil
                # shutil.rmtree(process_info['output_dir'], ignore_errors=True)
    
    def _monitor_process(self, stream_id):
        """Monitor FFmpeg process for errors"""
        if stream_id not in self.processes:
            return
            
        process = self.processes[stream_id]['process']
        try:
            stdout, stderr = process.communicate(timeout=10)
            if process.returncode != 0:
                print(f"FFmpeg process error for {stream_id}: {stderr.decode()}")
                del self.processes[stream_id]
        except subprocess.TimeoutExpired:
            # Process is still running (normal)
            pass
    
    def get_status(self, stream_id):
        """Get conversion status"""
        if stream_id in self.processes:
            process = self.processes[stream_id]['process']
            return {
                'running': process.poll() is None,
                'rtsp_url': self.processes[stream_id]['rtsp_url']
            }
        return {'running': False}

# Global converter instance
stream_converter = StreamConverter()

# -----------------------------
# RTSP Conversion Endpoints
# -----------------------------
@app.route("/api/convert_rtsp", methods=["POST"])
def convert_rtsp():
    """Convert RTSP stream to HLS format"""
    data = request.get_json()
    rtsp_url = data.get("rtsp_url")

    if not rtsp_url:
        return jsonify({"success": False, "error": "RTSP URL is required"}), 400

    # Validate RTSP URL
    if not rtsp_url.startswith('rtsp://'):
        return jsonify({"success": False, "error": "Invalid RTSP URL format"}), 400

    stream_id = str(uuid.uuid4())
    
    # Start conversion
    success = stream_converter.start_conversion(rtsp_url, stream_id)
    
    if success:
        hls_url = f"http://localhost:5000/api/hls_streams/{stream_id}/index.m3u8"
        return jsonify({
            "success": True,
            "hls_url": hls_url,
            "stream_id": stream_id,
            "message": "RTSP conversion started"
        }), 200
    else:
        return jsonify({"success": False, "error": "Failed to start conversion"}), 500

@app.route("/api/stop_rtsp", methods=["POST"])
def stop_rtsp():
    """Stop RTSP conversion"""
    data = request.get_json()
    stream_id = data.get("stream_id")
    
    if not stream_id:
        return jsonify({"success": False, "error": "Stream ID is required"}), 400
    
    stream_converter.stop_conversion(stream_id)
    return jsonify({"success": True, "message": "Stream conversion stopped"})

@app.route("/api/stream_status/<stream_id>", methods=["GET"])
def stream_status(stream_id):
    """Get stream conversion status"""
    status = stream_converter.get_status(stream_id)
    return jsonify(status)

@app.route("/api/hls_streams/<path:filename>")
def serve_hls(filename):
    """Serve HLS files"""
    return send_from_directory(HLS_DIR, filename)

# -----------------------------
# Blueprints Import & Database Connection
# -----------------------------
from routes.overlays import overlay_bp
from routes.livestream import livestream_bp

# 🔧 CRITICAL FIX: Connect database to blueprints
overlay_bp.db = db  # This makes db accessible in overlay routes
livestream_bp.db = db  # For livestream routes if needed

app.register_blueprint(overlay_bp, url_prefix="/api/overlays")
app.register_blueprint(livestream_bp, url_prefix="/api/livestream")

# -----------------------------
# Health & Root Endpoints
# -----------------------------
@app.route("/")
def home():
    return jsonify({
        "message": "LiveStream Pro API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/api/health",
            "convert_rtsp": "/api/convert_rtsp",
            "stop_rtsp": "/api/stop_rtsp",
            "stream_status": "/api/stream_status/<id>",
            "overlays": "/api/overlays",
            "livestream": "/api/livestream"
        }
    })

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "message": "Backend running successfully",
        "database": "connected",
        "active_streams": len(stream_converter.processes)
    }), 200

# -----------------------------
# Start Server
# -----------------------------
if __name__ == "__main__":
    print("🚀 LiveStream Pro Backend starting on http://localhost:5000")
    print("📁 HLS streams directory:", HLS_DIR)
    print("🗄️  MongoDB connected to:", MONGO_URI)
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=True)