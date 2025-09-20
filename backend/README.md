# AI Interview Backend

FastAPI backend for the AI-powered interview system using **Google Gemini API**.

## Features

- **Resume Parsing**: Extract structured data from PDF/DOCX/TXT files using Gemini
- **LLM Integration**: Generate personalized questions using Google Gemini
- **Text-to-Speech**: Convert questions to audio (Google Cloud TTS + browser fallback)
- **Speech-to-Text**: Convert user responses to text (Google Cloud STT + browser fallback)
- **AI Analysis**: Generate detailed interview reports with Gemini

## 🚀 Quick Setup with Gemini API

### 1. Get Your FREE Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Set Environment Variables

**Windows (PowerShell):**
```powershell
$env:GEMINI_API_KEY="your_gemini_api_key_here"
```

**Windows (CMD):**
```cmd
set GEMINI_API_KEY=your_gemini_api_key_here
```

**Linux/Mac:**
```bash
export GEMINI_API_KEY="your_gemini_api_key_here"
```

### 4. Run the Server

```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 🌟 Advanced Setup (Optional)

For enhanced TTS/STT with Google Cloud:

1. **Create Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Text-to-Speech and Speech-to-Text APIs

2. **Set up authentication**:
   ```bash
   export GOOGLE_CLOUD_PROJECT="your-project-id"
   export GOOGLE_APPLICATION_CREDENTIALS="path/to/service-account.json"
   ```

## API Endpoints

### Resume Processing
- `POST /api/upload-resume` - Upload and parse resume
- `GET /api/interview/{interview_id}` - Get interview data

### Interview Flow
- `POST /api/text-to-speech` - Convert question to audio
- `POST /api/speech-to-text` - Convert speech to text
- `POST /api/submit-response` - Submit user response

### Analysis
- `POST /api/generate-report` - Generate final report

### Health
- `GET /api/health` - Health check

## Integration

### Frontend Integration
Update your React frontend to use these endpoints:

```typescript
// Upload resume
const uploadResume = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch('http://localhost:8000/api/upload-resume', {
    method: 'POST',
    body: formData
  });
  
  return response.json();
};

// Get TTS audio
const getQuestionAudio = async (question: string) => {
  const response = await fetch('http://localhost:8000/api/text-to-speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });
  
  return response.json();
};
```

## Production Setup

For production deployment:

1. **Use real API keys**:
   - OpenAI API for LLM and TTS
   - Google Cloud Speech for STT
   - Or Azure/AWS alternatives

2. **Add database**:
   - Replace in-memory storage with PostgreSQL/MongoDB
   - Add proper data persistence

3. **Security**:
   - Add authentication middleware
   - Rate limiting
   - Input validation

4. **Monitoring**:
   - Add logging
   - Health checks
   - Error tracking

## Example Usage

```python
# Test the API
import requests

# Upload resume
with open('resume.pdf', 'rb') as f:
    response = requests.post(
        'http://localhost:8000/api/upload-resume',
        files={'file': f}
    )
    
interview_data = response.json()
print(f"Interview ID: {interview_data['interview_id']}")
print(f"Questions: {len(interview_data['questions'])}")
```
