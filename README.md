# 🎯 AI Interview Platform

A comprehensive AI-powered interview system built with **React**, **FastAPI**, and **Google Gemini AI**. Features real-time resume parsing, personalized question generation, voice synthesis, and intelligent interview analysis.

## 🚀 Features

### 🤖 AI-Powered Core
- **Smart Resume Parsing**: Extract structured data from PDF, DOCX, and TXT files using Gemini AI
- **Personalized Questions**: Generate tailored interview questions based on candidate background
- **Intelligent Analysis**: Comprehensive interview performance evaluation with scoring
- **OCR Support**: Handle image-based PDFs with automatic text extraction

### 🎙️ Voice & Audio
- **Text-to-Speech**: High-quality voice synthesis using Euron PlayAI
- **Multiple Voices**: Choose from various professional voices (American, British, Australian)
- **Speech-to-Text**: Browser-based recording with fallback support
- **Real-time Audio**: Seamless question playback and response recording

### 🎨 Modern Interface
- **React + TypeScript**: Modern, responsive frontend
- **Tailwind CSS**: Beautiful, consistent styling
- **Real-time Updates**: Live interview progress tracking
- **Mobile Friendly**: Works across all devices

### 🔧 Production Ready
- **FastAPI Backend**: High-performance Python API
- **Error Handling**: Comprehensive error management
- **API Documentation**: Auto-generated Swagger docs
- **Scalable Architecture**: Modular, maintainable codebase

## 📋 Prerequisites

### Required
- **Python 3.8+**
- **Node.js 16+**
- **Google Gemini API Key** (Free at [Google AI Studio](https://makersuite.google.com/app/apikey))

### Optional (for enhanced features)
- **Euron PlayAI API Key** (for premium TTS)
- **Google Cloud Account** (for cloud TTS/STT)

## 🛠️ Installation

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/ai-interview-platform.git
cd ai-interview-platform
```

### 2. Backend Setup
```bash
cd glimmer-ai-craft/backend

# Install Python dependencies
pip install -r requirements.txt

# Install OCR dependencies (for image-based PDFs)
pip install pytesseract Pillow pdf2image

# Set environment variables
$env:GEMINI_API_KEY="your_gemini_api_key_here"
$env:EURON_API_KEY="your_euron_api_key_here"  # Optional

# Start backend server
python main.py
```

### 3. Frontend Setup
```bash
cd glimmer-ai-craft

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔑 API Keys Setup

### Google Gemini API (Required)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Click "Create API Key"
4. Copy and set: `$env:GEMINI_API_KEY="your_key_here"`

### Euron PlayAI (Optional - for premium TTS)
1. Get API key from Euron platform
2. Set: `$env:EURON_API_KEY="your_euron_key_here"`

## 🎯 Usage

### 1. Upload Resume
- Support for **PDF**, **DOCX**, and **TXT** files
- Automatic text extraction with OCR fallback
- Real-time parsing with AI validation

### 2. AI Question Generation
- Personalized questions based on resume content
- Multiple difficulty levels and categories
- Time limits and evaluation criteria

### 3. Interview Process
- Text-to-speech question playback
- Voice recording for responses
- Real-time progress tracking

### 4. AI Analysis
- Comprehensive performance evaluation
- Category-wise scoring (Technical, Communication, etc.)
- Detailed feedback and recommendations

## 📊 API Endpoints

### Resume Processing
- `POST /api/upload-resume` - Upload and parse resume
- `GET /api/interview/{id}` - Get interview data

### Interview Flow
- `POST /api/text-to-speech` - Convert text to speech
- `POST /api/speech-to-text` - Convert speech to text
- `POST /api/submit-response` - Submit interview response

### Analysis
- `POST /api/generate-report` - Generate interview analysis
- `GET /api/health` - Health check
- `GET /api/tts-voices` - Available TTS voices

## 🔧 Configuration

### Environment Variables
```bash
# Required
GEMINI_API_KEY=your_gemini_api_key

# Optional
EURON_API_KEY=your_euron_api_key
GOOGLE_CLOUD_PROJECT=your_project_id
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json
```

### Server Configuration
```python
# Backend server runs on http://localhost:8000
# Frontend dev server runs on http://localhost:3000
# API documentation available at http://localhost:8000/docs
```

## 🏗️ Architecture

```
├── glimmer-ai-craft/          # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Main application pages
│   │   ├── services/         # API integration
│   │   └── hooks/            # Custom React hooks
│   └── backend/              # Backend (FastAPI + Python)
│       ├── main.py           # Main application server
│       ├── requirements.txt  # Python dependencies
│       └── README.md         # Backend documentation
```

## 🧪 Testing

### Backend Tests
```bash
cd glimmer-ai-craft/backend
python test_upload.py          # Test resume upload
python test_euron_tts.py       # Test TTS functionality
```

### Frontend Tests
```bash
cd glimmer-ai-craft
npm test                       # Run test suite
npm run lint                   # Code linting
```

## 🚀 Deployment

### Backend (FastAPI)
```bash
# Production server
pip install uvicorn[standard]
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Frontend (React)
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎉 Acknowledgments

- **Google Gemini AI** - Advanced language processing
- **Euron PlayAI** - High-quality voice synthesis
- **FastAPI** - Modern Python web framework
- **React** - Frontend user interface
- **Tailwind CSS** - Utility-first styling

## 📞 Support

For support and questions:
- 📧 Email: support@ai-interview-platform.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/ai-interview-platform/issues)
- 📖 Docs: [Documentation](https://github.com/yourusername/ai-interview-platform/wiki)

---

**Built with ❤️ for the future of AI-powered recruiting**
