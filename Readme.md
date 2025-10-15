# RTSP Livestream App with Overlays

This project is a **Full Stack Livestream App** built with **Flask (Python)**, **React**, and **MongoDB**. Users can view a livestream video from an **RTSP URL** and manage custom overlays (text or logos) on the video. The app supports creating, reading, updating, and deleting overlay settings.

---

## **Features**

### **Landing Page**
- Users can input an RTSP URL to view a livestream.
- Basic video controls: play, pause, and volume.

### **Overlay Options**
- Add custom overlays (text or logos) on the livestream.
- Overlays can be positioned and resized.
- Overlays are saved in MongoDB.

### **CRUD API for Overlays**
- **Create:** Save custom overlay settings.
- **Read:** Retrieve saved overlays.
- **Update:** Modify existing overlays.
- **Delete:** Remove overlays.

---

## **Tech Stack**

- **Backend:** Python, Flask, OpenCV, PyMongo  
- **Frontend:** React  
- **Database:** MongoDB  
- **Video Streaming:** RTSP-compatible  

---

## **Project Structure**

```

livestream-app/
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── models.py
│   ├── routes/
│   │   ├── overlays.py
│   │   └── livestream.py
│   ├── utils/
│   │   └── rtsp_stream.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/index.html
│   ├── src/App.jsx
│   ├── src/index.jsx
│   ├── src/components/VideoPlayer.jsx
│   ├── src/components/OverlayManager.jsx
│   └── src/api/overlayApi.js
│
├── .env
└── README.md

````

---

## **Setup Instructions (Windows)**

### **1. Backend Setup**

1. Open Command Prompt and navigate to backend folder:
```cmd
cd D:\path\to\livestream-app\backend
````

2. Create a virtual environment using Python 3.10:

```cmd
py -3.10 -m venv venv
```

3. Activate the virtual environment:

```cmd
venv\Scripts\activate
```

4. Install dependencies:

```cmd
pip install -r requirements.txt
```

5. Create a `.env` file with your MongoDB URI:

```
MONGO_URI=mongodb://localhost:27017/livestream_db
```

6. Run the backend:

```cmd
python app.py
```

* Backend will run on `http://localhost:5000`

---

### **2. Frontend Setup**

1. Open a new Command Prompt and navigate to frontend folder:

```cmd
cd D:\path\to\livestream-app\frontend
```

2. Install Node dependencies:

```cmd
npm install
```

3. Run React frontend:

```cmd
npm start
```

* App will open at `http://localhost:3000`

---

## **Usage**

### **Viewing Livestream**

1. Go to the frontend app.
2. Enter your **RTSP URL** in the input box.
3. The livestream will appear below.

### **Managing Overlays**

1. In **Overlay Manager**, enter overlay `Name` and `Text`.
2. Click **Add Overlay**.
3. Overlays are saved in MongoDB and will appear on the livestream.

---

## **API Endpoints**

| Method | Endpoint                     | Description            |
| ------ | ---------------------------- | ---------------------- |
| POST   | `/api/overlays`              | Create new overlay     |
| GET    | `/api/overlays`              | Retrieve all overlays  |
| PUT    | `/api/overlays/<name>`       | Update overlay by name |
| DELETE | `/api/overlays/<name>`       | Delete overlay by name |
| GET    | `/api/stream?url=<RTSP_URL>` | Livestream video feed  |

---

## **Notes**

* Use [rtsp.me](https://rtsp.me) to create temporary RTSP streams for testing.
* Ensure MongoDB is running before starting the backend.
* Overlays are currently text-based, but you can extend to images/logos.

---

## **Optional Production Setup**

* Use **Gunicorn + Nginx** for Flask backend.
* Use **nginx or Caddy** to serve React frontend.
* Dockerize backend and frontend for one-command deployment.

---

## **Author**

* **Full Stack Developer:** Raju Sabhavath
