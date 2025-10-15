import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/livestream_app")
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
    PORT = int(os.getenv("PORT", 5000))
    
    # RTSP Configuration
    RTSP_TIMEOUT = 30
    SUPPORTED_FORMATS = ['mp4', 'm3u8', 'rtsp']