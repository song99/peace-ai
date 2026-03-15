FROM python:3.10-slim

WORKDIR /app

# ติดตั้ง System Dependencies
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

# ติดตั้ง Python Dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ก๊อปปี้ทุกอย่าง (รวมถึง peace-ai-backend-key.json และโฟลเดอร์ peace_ai)
COPY . .

# ตรวจสอบว่ามีไฟล์ main.py อยู่ในตำแหน่งที่ถูกต้อง
RUN ls -la

# ใช้โครงสร้างการรันที่ Cloud Run แนะนำ
ENV PORT=8080
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]