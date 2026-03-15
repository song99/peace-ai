## ⚙️ How to Run Locally

### Prerequisites

- **Node.js** and **npm** installed.
- **Python 3.9+** installed.
- **Expo Go** app installed on your physical iOS or Android device.

### 1. Backend Setup (FastAPI)

1. Open a terminal and navigate to the backend folder:
   `cd backend`
2. Create a virtual environment and activate it:
   `python -m venv venv`
   `source venv/bin/activate` (On Windows: `venv\Scripts\activate`)
3. Install dependencies:
   `pip install -r requirements.txt`
4. Create a `.env` file in the backend folder and add your API keys:
   `GOOGLE_API_KEY="your_gemini_key"`
   `TTS_API_KEY="your_google_cloud_tts_key"`
   `SPREADSHEET_ID="your_google_sheet_id"`
5. Start the server:
   `uvicorn main:app --host 0.0.0.0 --port 8080`

### 2. Frontend Setup (React Native / Expo)

1. Open a new terminal and navigate to the frontend folder:
   `cd frontend`
2. Install dependencies:
   `npm install`
3. Update the API URL:
   Open the file where your API calls are made (e.g., `Sanctuary.tsx` or `api.js`) and change the backend URL to your local IP address (e.g., `http://192.168.1.X:8080/chat`).
4. Start the Expo server:
   `npx expo start`
5. Scan the QR code with your phone's camera (iOS) or the Expo Go app (Android) to launch the app!
