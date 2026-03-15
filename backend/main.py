import os
import sys
import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from google import genai 

# Import tools
try:
    from tool import (
        search_temple_from_sheets, 
        generate_temple_image, 
        generate_monk_voice_base64
    )
except Exception as e:
    print(f"FATAL BOOT ERROR: {str(e)}")
    sys.exit(1)

# Initialize the GenAI client
client = genai.Client()

app = FastAPI(title="Peace AI Backend")

# 🌐 CORS - Allows your mobile app to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "ok", "message": "Peace AI Backend is ready!"}

@app.post("/chat")
async def chat_endpoint(request: Request):
    try:
        body = await request.json()
        user_input = body.get("message", "Peace")
        
        print(f"📩 [MAIN] Processing: {user_input}")

        # 1. Gemini extracts the English category keyword
        categories = "Luck, Love, Wealth, Health, Work, Stress"
        prompt = f"Extract one category from [{categories}] based on: '{user_input}'. If no match, return 'Peace'. Answer with ONLY the word."
        
        response = client.models.generate_content(model="gemini-2.0-flash", contents=prompt)
        keyword = response.text.strip()
        print(f"🔍 [MAIN] Keyword: {keyword}")

        # 2. Get data from Sheet (Includes Thai-to-English translation for UI)
        temple_data = search_temple_from_sheets(keyword)
        
        if not temple_data:
            raise Exception("No matching data found.")

        # 3. Generate Image and Voice
        img_result = generate_temple_image(temple_data['image_prompt'])
        audio_result = generate_monk_voice_base64(temple_data['raw_pray_text'])

        return {
            "reply": f"Welcome to {temple_data['temple_name']}",
            "temple_name": temple_data['temple_name'],
            "pray_text": temple_data['pray_text'], 
            "image_base64": img_result.get("image_base64", ""),
            "sound": audio_result.get("audio_base64", "") 
        }

    except Exception as e:
        print(f"🚨 [SERVER ERROR]: {str(e)}")
        return {
            "reply": "Apologies, the mind is clouded.",
            "temple_name": "Sanctuary of Mind",
            "pray_text": f"Error: {str(e)}",
            "image_base64": "",
            "sound": ""
        }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=port)