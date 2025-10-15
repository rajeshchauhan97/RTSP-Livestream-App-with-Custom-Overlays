from flask import Blueprint, request, jsonify
from utils.rtsp_stream import rtsp_converter
import logging

livestream_bp = Blueprint('livestream', __name__)

@livestream_bp.route('/api/stream/connect', methods=['POST'])
def connect_stream():
    """Connect to RTSP stream and convert to HLS"""
    try:
        data = request.get_json()
        rtsp_url = data.get('stream_url')
        
        if not rtsp_url:
            return jsonify({"success": False, "error": "No stream URL provided"}), 400
        
        # Start RTSP to HLS conversion
        result = rtsp_converter.start_conversion(rtsp_url)
        
        return jsonify(result)
        
    except Exception as e:
        logging.error(f"Error connecting stream: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

@livestream_bp.route('/api/stream/disconnect', methods=['POST'])
def disconnect_stream():
    """Stop RTSP conversion"""
    try:
        rtsp_converter.stop_conversion()
        return jsonify({"success": True, "message": "Stream disconnected"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@livestream_bp.route('/api/stream/status', methods=['GET'])
def get_stream_status():
    """Get current stream status"""
    status = rtsp_converter.get_status()
    return jsonify(status)

@livestream_bp.route('/api/stream/demo-urls', methods=['GET'])
def get_demo_urls():
    """Get demo stream URLs"""
    return jsonify({
        "demo_streams": [
            {
                "name": "MP4 Demo Video (Recommended)",
                "url": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                "type": "mp4",
                "reliable": True
            },
            {
                "name": "Big Buck Bunny (HLS)",
                "url": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
                "type": "hls",
                "reliable": False
            },
            {
                "name": "RTSP Test Stream",
                "url": "rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov",
                "type": "rtsp",
                "reliable": False
            }
        ]
    })