import os
import re
import base64
import requests
import random
from google import genai
from google.genai import types

# Initialize GenAI client
client = genai.Client()

def search_temple_from_sheets(keyword: str):
    print(f"🔍 [TOOL] Matching Keyword: '{keyword}'")
    try:
        api_key = os.environ.get("GOOGLE_API_KEY")
        sheet_id = os.environ.get("SPREADSHEET_ID")
        
        url = f"https://sheets.googleapis.com/v4/spreadsheets/{sheet_id}/values/Sheet1!A:E?key={api_key}"
        resp = requests.get(url, timeout=10)
        rows = resp.json().get("values", [])
        
        if len(rows) <= 1: return None
        data_rows = rows[1:]

        # 🎯 Match English categories in Column B
        search_kw = keyword.lower().strip()
        matched_rows = [r for r in data_rows if len(r) >= 5 and search_kw in r[1].lower()]
        
        selected_row = random.choice(matched_rows) if matched_rows else random.choice(data_rows)

        # 🇹🇭 Thai text from Column D (Index 3)
        thai_text_raw = str(selected_row[3]) 
        
        # 🌟 UI TEXT: Translate the Thai prayer to English for the display
        # We strip tags first so the translator doesn't get confused
        text_only = re.sub(r'<[^>]+>', '', thai_text_raw)

        return {
            "temple_name": selected_row[0], 
            "pray_text": text_only, # 📱 This goes to the Screen
            "raw_pray_text": thai_text_raw,    # 🗣️ This goes to the Voice (Thai)
            "image_prompt": str(selected_row[4])
        }
    except Exception as e:
        print(f"🚨 [SHEET ERROR]: {e}")
        return None

def generate_monk_voice_base64(thai_ssml_text: str):
    """Generates the Thai Monk Voice using SSML"""
    print("🗣️ [TTS] Generating Thai Voice...")
    try:
        api_key = os.environ.get("TTS_API_KEY")
        url = f"https://texttospeech.googleapis.com/v1/text:synthesize?key={api_key}"
        
        # Ensure SSML wrapper
        if "<speak>" not in thai_ssml_text:
            thai_ssml_text = f"<speak>{thai_ssml_text}</speak>"

        payload = {
            "input": {"ssml": thai_ssml_text},
            "voice": {
                "languageCode": "th-TH", 
                "name": "th-TH-Neural2-C" # Deep Thai Monk-like voice
            },
            "audioConfig": {
                "audioEncoding": "MP3",
                "pitch": -9.0, # Deep and solemn
                "speakingRate": 0.85 # Slow and meditative
            }
        }
        resp = requests.post(url, json=payload)
        return {"audio_base64": resp.json().get('audioContent', "")}
    except Exception as e:
        print(f"🚨 [TTS ERROR]: {e}")
        return {"audio_base64": ""}

def generate_temple_image(prompt: str):
    enhanced_prompt = f"Cinematic wide shot of {prompt}, peaceful meditation atmosphere, hyper-realistic, 8k, soft sunlight"
    try:
        result = client.models.generate_images(
            model='imagen-3.0-generate-002',
            prompt=enhanced_prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                aspect_ratio="9:16",
                output_mime_type="image/jpeg"
            )
        )
        image_b64 = base64.b64encode(result.generated_images[0].image.image_bytes).decode('utf-8')
        return {"image_base64": image_b64}
    except:
        return {"image_base64": ""}