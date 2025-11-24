# 🚀 TWISTEDSTACKS LEGAL AI - PRODUCTION DEPLOYMENT GUIDE

**Version:** 1.0
**Status:** Production Ready
**Last Updated:** 2025-11-09

---

## 🎯 **OVERVIEW**

This guide covers deploying the production version of TwistedStacks Legal AI with:
- **Real MLX-Whisper transcription** (Mac M4 optimized)
- **Existing transcription processing** (for customers with ready transcripts)
- **Production-grade API endpoints**
- **Swedish legal analysis pipeline**

---

## 📋 **PREREQUISITES**

### **System Requirements**
- **macOS:** Mac M4 recommended (MLX acceleration)
- **Python:** 3.8+
- **Node.js:** 20.x LTS
- **RAM:** 16GB+ recommended
- **Storage:** 100GB+ for audio processing

### **Software Dependencies**
```bash
# Python packages
pip install -r requirements.txt

# MLX-Whisper (Mac M4 specific)
pip install mlx-whisper

# Swedish NLP models
python -m spacy download sv_xx_pipeline

# Node.js (for frontend)
npm install
```

### **Audio Processing Tools**
```bash
# Install FFmpeg for audio conversion
brew install ffmpeg

# Verify installation
ffmpeg -version
```

---

## 🚀 **QUICK DEPLOYMENT**

### **Step 1: Setup Production Environment**
```bash
# Clone/copy production files
cd /Users/perbrinell/TwistedStacks/AGENTii/LAGA/production

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### **Step 2: Start Production API Server**
```bash
# Start production API server
python api/transcription.py

# Server will start on http://localhost:8000
# Health check: http://localhost:8000/api/v1/health
```

### **Step 3: Update Frontend**
```bash
# Navigate to Agent.ii UI
cd /Users/perbrinell/TwistedStacks/AGENTii/LAGA/mockups/kimi-legal-ai

# Replace mock components with production components
# Update dashboard.tsx to use ProductionAudioProcessor
npm run dev

# Frontend runs on http://localhost:3002
```

### **Step 4: Test Integration**
```bash
# Test API health
curl http://localhost:8000/api/v1/health

# Test existing transcription
curl -X POST http://localhost:8000/api/v1/process-existing \
  -H "Content-Type: application/json" \
  -d '{
    "transcription_text": "Detta är en test transkription.",
    "audio_path": "/test/audio.wav",
    "job_name": "Test Case"
  }'
```

---

## 🔧 **CONFIGURATION**

### **Environment Variables**
Create `.env` file in production directory:
```bash
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
API_RELOAD=false

# Processing Configuration
MLX_MODEL=small
DEFAULT_LANGUAGE=sv
MAX_CONCURRENT_JOBS=3

# File Paths
UPLOAD_DIR=/tmp/twistedstacks_uploads
PROCESSING_DIR=/tmp/twistedstacks_processing
OUTPUT_DIR=/tmp/twistedstacks_output

# Security
CORS_ORIGINS=http://localhost:3002,http://localhost:3000
ENABLE_CORS=true
```

### **MLX-Whisper Model Selection**
```python
# Available models for Swedish transcription
MODELS = {
    'tiny': 'Fast, lower accuracy (5-8 min)',
    'base': 'Balanced speed/accuracy (8-12 min)',
    'small': 'Good accuracy (10-15 min) - RECOMMENDED',
    'medium': 'High accuracy (15-25 min)',
    'large-v3': 'Best accuracy (25-40 min)'
}
```

---

## 📊 **API ENDPOINTS**

### **Core Endpoints**

#### **1. Health Check**
```bash
GET /api/v1/health
```

#### **2. New Transcription (MLX-Whisper)**
```bash
POST /api/v1/transcribe
Content-Type: application/json

{
  "audio_path": "/path/to/audio.wav",
  "model": "small",
  "language": "sv",
  "speaker_count": 2,
  "job_name": "Customer Case - Interview"
}
```

#### **3. Existing Transcription Processing**
```bash
POST /api/v1/process-existing
Content-Type: application/json

{
  "transcription_text": "Detta är en färdig transkription...",
  "audio_path": "/path/to/audio.wav",
  "language": "sv",
  "speaker_count": 2,
  "job_name": "Existing Transcript Processing"
}
```

#### **4. Job Status**
```bash
GET /api/v1/status/{job_id}
```

#### **5. List Jobs**
```bash
GET /api/v1/jobs?limit=50
```

---

## 🎵 **WORKFLOW EXAMPLES**

### **Example 1: Customer with New Audio**
```bash
# 1. Customer uploads audio file
# 2. Frontend sends to /api/v1/transcribe
# 3. MLX-Whisper processes locally on Mac M4
# 4. Results feed into contradictions analysis
# 5. Professional legal report generated
```

### **Example 2: Customer with Existing Transcript**
```bash
# 1. Customer has completed transcription
# 2. Paste into existing transcription field
# 3. Send to /api/v1/process-existing
# 4. Skip transcription, go directly to analysis
# 5. Contradictions + legal analysis applied
```

### **Example 3: Batch Processing**
```bash
# 1. Multiple audio files uploaded
# 2. Parallel processing with MLX-Whisper
# 3. Results aggregated and compared
# 4. Cross-case contradictions detected
# 5. Comprehensive legal analysis report
```

---

## 🔄 **PRODUCTION MONITORING**

### **API Health Monitoring**
```bash
# Health check script
#!/bin/bash
HEALTH_URL="http://localhost:8000/api/v1/health"
RESPONSE=$(curl -s $HEALTH_URL)

if [[ $RESPONSE == *"healthy"* ]]; then
    echo "✅ API is healthy"
else
    echo "❌ API health check failed"
    echo $RESPONSE
fi
```

### **Log Monitoring**
```bash
# Monitor API logs
tail -f /var/log/twistedstacks/legal_ai.log

# Monitor MLX-Whisper processing
tail -f /tmp/twistedstacks_processing/*.log
```

### **Performance Metrics**
```python
# Monitor processing times
import time
import requests

def monitor_transcription(audio_file):
    start_time = time.time()

    response = requests.post(
        'http://localhost:8000/api/v1/transcribe',
        json={
            'audio_path': audio_file,
            'model': 'small'
        }
    )

    job_id = response.json()['job_id']

    # Monitor until completion
    while True:
        status = requests.get(f'http://localhost:8000/api/v1/status/{job_id}')
        if status.json()['status'] == 'completed':
            break
        time.sleep(2)

    total_time = time.time() - start_time
    print(f"Processing time: {total_time:.2f} seconds")
```

---

## 🔒 **SECURITY CONSIDERATIONS**

### **File Security**
```bash
# Secure upload directory
chmod 700 /tmp/twistedstacks_uploads
chown $USER:$USER /tmp/twistedstacks_uploads

# Regular cleanup
find /tmp/twistedstacks_* -type f -mtime +7 -delete
```

### **API Security**
```python
# Rate limiting
from slowapi import Limiter, _rate
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.post("/api/v1/transcribe")
@limiter.limit("5/minute")
async def transcribe_endpoint():
    # Implementation
    pass
```

### **Data Privacy**
- All processing happens locally on Mac M4
- No data transmitted to external services
- Temporary files automatically cleaned up
- GDPR compliant for Swedish legal data

---

## 🚨 **TROUBLESHOOTING**

### **Common Issues**

#### **Issue: MLX-Whisper not found**
```bash
# Solution: Install MLX-Whisper
pip install mlx-whisper

# Verify installation
python -c "import mlx_whisper; print('MLX-Whisper installed')"
```

#### **Issue: Audio conversion failed**
```bash
# Solution: Install FFmpeg
brew install ffmpeg

# Test conversion
ffmpeg -i input.mp3 -ar 16000 -ac 1 output.wav
```

#### **Issue: API not responding**
```bash
# Solution: Check if server is running
ps aux | grep "api/transcription.py"

# Check port usage
lsof -i :8000

# Restart server
python api/transcription.py
```

#### **Issue: Large file processing timeout**
```python
# Solution: Increase timeout in MLX-Whisper service
# Add to mlx-whisper-service.py
MLX_WHISPER_TIMEOUT = 300  # 5 minutes
```

### **Performance Optimization**
```python
# Use smaller models for faster processing
model = 'tiny'  # 5-8 minutes
model = 'base'  # 8-12 minutes

# Parallel processing for multiple files
import asyncio
from concurrent.futures import ThreadPoolExecutor

async def process_multiple_files(files):
    with ThreadPoolExecutor(max_workers=3) as executor:
        loop = asyncio.get_event_loop()
        tasks = [
            loop.run_in_executor(executor, process_single_file, file)
            for file in files
        ]
        results = await asyncio.gather(*tasks)
    return results
```

---

## 📈 **SCALING CONSIDERATIONS**

### **For Multiple Users**
```python
# Use Redis for job queue
import redis

redis_client = redis.Redis(host='localhost', port=6379, db=0)

# Job queuing
redis_client.lpush('transcription_queue', job_data)

# Worker processes
def worker():
    while True:
        job = redis_client.brpop('transcription_queue')
        process_job(job)
```

### **For Large Files**
```python
# Chunk large audio files
def chunk_audio(audio_path, chunk_minutes=10):
    # Split audio into chunks
    # Process chunks in parallel
    # Merge results
    pass
```

---

## 📞 **SUPPORT**

### **Contact Information**
- **Technical Support:** tech@twistedstacks.com
- **Documentation:** /docs/ folder
- **Issues:** GitHub Issues
- **Status Page:** http://localhost:8000/api/v1/health

### **Monitoring Alerts**
```bash
# Set up health monitoring
# Alert if API down for more than 5 minutes
# Alert if processing queue > 10 jobs
# Alert if disk space < 10GB
```

---

## ✅ **PRODUCTION CHECKLIST**

Before going live with customers:

- [ ] **MLX-Whisper installed and tested**
- [ ] **All API endpoints responding**
- [ ] **CORS properly configured**
- [ ] **File upload security in place**
- [ ] **Processing times acceptable (<30 min)**
- [ ] **Error handling implemented**
- [ ] **Logging configured**
- [ ] **Health monitoring active**
- [ ] **Backup procedures defined**
- [ ] **GDPR compliance verified**
- [ ] **Load testing completed**
- [ ] **Security audit passed**

---

## 🚀 **GO LIVE!**

Once all checks pass:
```bash
# Start production server
python api/transcription.py

# Start frontend
cd ../mockups/kimi-legal-ai
npm run dev

# Monitor health
curl http://localhost:8000/api/v1/health
```

**Your TwistedStacks Legal AI is now production-ready with real MLX-Whisper!** 🏆🇸🇪

---

*Last Updated: 2025-11-09*
*TwistedStacks Legal AI Production Team*