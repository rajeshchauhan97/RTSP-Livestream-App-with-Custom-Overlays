# 🎥 LiveStream Pro – RTSP Livestream App with Custom Overlays

**LiveStream Pro** is a **Full Stack Livestream Application** built using **Flask**, **React**, and **MongoDB**.
It allows users to view **live RTSP video streams** and manage **custom overlays (text or logos)** in real-time.
Supports full **CRUD operations** for overlays.

---

## 🚀 Features

### **Landing Page**

* Users can input an **RTSP URL** to view a livestream.
* Video embedded on the landing page with basic controls: **play, pause, volume**.

### **App Functionality**

* Play livestream from RTSP URL.
* Support multiple video types (RTSP/HLS/MP4 if needed).
* Basic controls for playback.

### **Overlay Options**

* Users can add custom overlays (text or logos).
* Overlays can be positioned and resized.

### **CRUD API for Overlays**

* **Create:** Save overlay settings (position, size, content).
* **Read:** Retrieve saved overlays.
* **Update:** Modify existing overlay settings.
* **Delete:** Remove overlays.

---

## 🧠 Tech Stack

| Layer         | Technology                            |
| ------------- | ------------------------------------- |
| **Frontend**  | React.js                              |
| **Backend**   | Flask, Flask-CORS, Werkzeug           |
| **Database**  | MongoDB                               |
| **Streaming** | RTSP-compatible video (OpenCV/FFmpeg) |
| **Runtime**   | Node.js + Python 3.10                 |

---

## 📂 Project Structure

```
livestream-app/
│
├── backend/
│   ├── app.py                  # Main Flask app
│   ├── config.py               # Environment variables, MongoDB config
│   ├── models.py               # MongoDB models
│   ├── routes/
│   │   ├── overlays.py         # Overlay CRUD API
│   │   └── stream_routes.py    # RTSP/HLS stream handling
│   ├── utils/
│   │   └── video_processor.py  # RTSP video processing
│   ├── requirements.txt        # Backend dependencies
│   └── .env                    # MongoDB URI
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   ├── components/
│   │   │   ├── VideoPlayer.jsx
│   │   │   ├── OverlayManager.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   └── OverlayForm.jsx
│   │   ├── api/
│   │   │   └── overlayApi.js
│   │   └── styles/
│   │       ├── App.css
│   │       ├── VideoPlayer.css
│   │       └── OverlayManager.css
│   ├── package.json
│   └── vite.config.js
│
├── documentation/
│   ├── API_Documentation.md
│   ├── User_Guide.md
│   └── Setup_Instructions.md
│
├── .env
└── README.md
```

---

## ⚙️ Backend Setup (Flask)

1. Navigate to backend folder:

```bash
cd backend
```

2. Create & activate virtual environment:

```bash
py -3.10 -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create `.env` file with MongoDB URI:

```
MONGO_URI=mongodb://localhost:27017/livestream_db
```

5. Run Flask server:

```bash
python app.py
```

Backend runs at: 📡 `http://localhost:5000`

### **Backend Dependencies (`requirements.txt`)**

```
Flask==2.3.3
Flask-CORS==4.0.0
pymongo==4.5.0
python-dotenv==1.0.0
Werkzeug==2.3.7
```

---

## 🎨 Frontend Setup (React)

1. Navigate to frontend folder:

```bash
cd ../frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start React app:

```bash
npm start
```

Frontend runs at: 🌐 `http://localhost:3000`

---

## 📡 API Endpoints

| Method     | Endpoint                     | Description            |
| ---------- | ---------------------------- | ---------------------- |
| **POST**   | `/api/overlays`              | Create a new overlay   |
| **GET**    | `/api/overlays`              | Retrieve all overlays  |
| **PUT**    | `/api/overlays/<name>`       | Update overlay by name |
| **DELETE** | `/api/overlays/<name>`       | Delete overlay by name |
| **GET**    | `/api/stream?url=<RTSP_URL>` | Stream RTSP video feed |

---

## 🧩 Example Overlay JSON

```json
{
  "name": "LiveChat",
  "type": "text",
  "content": "User123: Hello!",
  "position": { "x": 100, "y": 150 },
  "size": { "width": 300, "height": 50 }
}
```

---

## 📺 Using the App

1. Run **Flask backend**: `python app.py`
2. Start **React frontend**: `npm start`
3. Open browser → [http://localhost:3000](http://localhost:3000)
4. Enter RTSP Stream URL (example: `rtsp://rtsp.me/abcd1234`)
5. Manage overlays via **Overlay Manager** UI

---

## 🧠 Notes

* Use [**rtsp.me**](https://rtsp.me) for free temporary RTSP streams
* MongoDB must be running locally (`mongodb://localhost:27017`)
* Overlays are stored in MongoDB and auto-loaded on page refresh
* Frontend communicates with backend via `overlayApi.js`

---

## 🧑‍💻 Author

**Raju Sabhavath** – Full Stack Developer
📧 [raju@example.com](mailto:raju@example.com)
🌐 [github.com/raju-sabhavath](https://github.com/raju-sabhavath)

---

## ⭐ Support

If this project helps you, please **star ⭐ this repository** on GitHub!

---

## 🏷️ License

MIT License

