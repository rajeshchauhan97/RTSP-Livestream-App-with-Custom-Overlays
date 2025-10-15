from datetime import datetime
from bson import ObjectId

class Overlay:
    @staticmethod
    def create_overlay_data(data):
        return {
            'name': data.get('name'),
            'content': data.get('content'),
            'type': data.get('type', 'text'),
            'position': data.get('position', 'top-left'),
            'size': data.get('size', 'medium'),
            'backgroundColor': data.get('backgroundColor', '#3498db'),
            'textColor': data.get('textColor', '#ffffff'),
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }

class Stream:
    @staticmethod
    def get_demo_streams():
        return [
            {
                "id": "1",
                "name": "MP4 Demo Video (Recommended)",
                "url": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                "type": "MP4",
                "reliable": True
            },
            {
                "id": "2",
                "name": "Big Buck Bunny (HLS)",
                "url": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
                "type": "HLS",
                "reliable": False
            },
            {
                "id": "3", 
                "name": "RTSP Test Stream",
                "url": "rtsp://your-rtsp-stream-here",
                "type": "RTSP",
                "reliable": False,
                "note": "Requires RTSP proxy setup"
            }
        ]