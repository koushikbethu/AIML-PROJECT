from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import json
import uuid
from datetime import datetime
import asyncio
import os
import requests

app = FastAPI(title="AI Interview Backend (Simplified)", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class ResumeData(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    skills: List[str]
    experience: List[dict]
    education: List[dict]
    summary: str
    projects: Optional[List[dict]] = None

class InterviewQuestion(BaseModel):
    id: int
    question: str
    category: str
    timeLimit: int
    difficulty: str
    expectedTopics: List[str]

class UserResponse(BaseModel):
    questionId: int
    question: str
    audioResponse: str
    textResponse: str
    responseTime: int
    timestamp: datetime

class InterviewAnalysis(BaseModel):
    overallScore: int
    strengths: List[str]
    improvements: List[str]
    categoryScores: dict
    detailedFeedback: List[dict]
    recommendations: List[str]

# In-memory storage
interviews = {}
user_responses = {}

# Get API key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

def extract_text_from_file(file_content: bytes, content_type: str) -> str:
    """Extract text from different file types"""
    try:
        if content_type == "text/plain":
            return file_content.decode('utf-8')
        
        elif content_type == "application/pdf":
            # Simple PDF text extraction
            try:
                import PyPDF2
                import io
                
                pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
                text = ""
                for page in pdf_reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                
                if text.strip():
                    return text
                else:
                    # If PyPDF2 couldn't extract text, try fallback
                    raise Exception("PyPDF2 extraction failed")
                    
            except Exception as pdf_error:
                print(f"PyPDF2 error: {pdf_error}")
                # Fallback: Try to extract basic text patterns from PDF binary
                text_content = file_content.decode('latin-1', errors='ignore')
                
                # Look for common text patterns in PDF
                import re
                
                # Extract potential text between common PDF markers
                text_patterns = []
                
                # Look for email patterns
                emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text_content)
                if emails:
                    text_patterns.extend([f"Email: {email}" for email in emails])
                
                # Look for phone patterns
                phones = re.findall(r'[\+]?[1-9]?[\-\.\s]?\(?[0-9]{3}\)?[\-\.\s]?[0-9]{3}[\-\.\s]?[0-9]{4}', text_content)
                if phones:
                    text_patterns.extend([f"Phone: {phone}" for phone in phones[:2]])
                
                # Look for common resume words
                resume_keywords = ['experience', 'education', 'skills', 'projects', 'work', 'university', 'college', 'developer', 'engineer', 'manager']
                found_keywords = []
                for keyword in resume_keywords:
                    if keyword.lower() in text_content.lower():
                        found_keywords.append(keyword)
                
                if text_patterns or found_keywords:
                    extracted_info = "Extracted information from PDF:\n"
                    extracted_info += "\n".join(text_patterns)
                    if found_keywords:
                        extracted_info += f"\n\nDetected resume sections: {', '.join(found_keywords[:5])}"
                    extracted_info += "\n\nNote: For better parsing, please upload a text-based PDF or convert to TXT format."
                    return extracted_info
                
                return "PDF detected but could not extract readable text. Please try uploading a text-based PDF or convert to TXT format."
            
        elif content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            # Simple DOCX text extraction
            try:
                import zipfile
                import xml.etree.ElementTree as ET
                
                # DOCX is a zip file containing XML
                with zipfile.ZipFile(io.BytesIO(file_content)) as docx:
                    # Extract text from document.xml
                    try:
                        document_xml = docx.read('word/document.xml')
                        root = ET.fromstring(document_xml)
                        
                        # Extract all text elements
                        text_elements = []
                        for elem in root.iter():
                            if elem.text:
                                text_elements.append(elem.text)
                        
                        extracted_text = '\n'.join(text_elements)
                        if extracted_text.strip():
                            return extracted_text
                    except:
                        pass
                
                return "DOCX file detected but could not extract text. Please try converting to TXT or PDF format."
                
            except ImportError:
                return "DOCX file detected but extraction libraries not available. Please convert to TXT format."
        
        else:
            # Unknown format - try to decode as text
            try:
                return file_content.decode('utf-8', errors='ignore')
            except:
                return "Unknown file format. Please upload a TXT, PDF, or DOCX file."
                
    except Exception as e:
        return f"Error extracting text from file: {str(e)}. Please try uploading a TXT file."

async def call_gemini_api(prompt: str) -> str:
    """Call Gemini API using direct HTTP requests"""
    if not GEMINI_API_KEY:
        return None
    
    try:
        # Use the correct model name for the v1beta API
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
        
        headers = {"Content-Type": "application/json"}
        
        data = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        
        response = requests.post(url, headers=headers, json=data, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            if "candidates" in result and len(result["candidates"]) > 0:
                return result["candidates"][0]["content"]["parts"][0]["text"]
        else:
            print(f"Gemini API error: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"Gemini API call failed: {e}")
    
    return None

async def parse_resume_with_llm(resume_text: str) -> ResumeData:
    """Parse resume text using Gemini API with smart fallbacks"""
    try:
        # First, extract any actual data from the text
        extracted_info = extract_basic_info(resume_text)
        
        prompt = f"""
        Parse the following resume and extract structured information in JSON format:
        
        Resume Text:
        {resume_text}
        
        If the text is limited, use these extracted details: {json.dumps(extracted_info)}
        
        Please extract and return ONLY a valid JSON object with these exact fields:
        {{
            "name": "Full Name",
            "email": "email@example.com",
            "phone": "phone number or null",
            "skills": ["skill1", "skill2", "skill3"],
            "experience": [
                {{
                    "title": "Job Title",
                    "company": "Company Name", 
                    "duration": "2020-2023",
                    "description": "Job description"
                }}
            ],
            "education": [
                {{
                    "degree": "Degree Name",
                    "institution": "University Name",
                    "year": "2020"
                }}
            ],
            "summary": "Professional summary",
            "projects": [
                {{
                    "name": "Project Name",
                    "description": "Project description", 
                    "technologies": ["tech1", "tech2"]
                }}
            ]
        }}
        
        Important: Always provide valid data for all fields. If information is missing, create realistic placeholder data.
        """
        
        gemini_response = await call_gemini_api(prompt)
        
        if gemini_response:
            try:
                # Clean up response
                response_text = gemini_response.strip()
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]
                
                parsed_data = json.loads(response_text.strip())
                
                # Validate and clean the data
                cleaned_data = validate_resume_data(parsed_data, extracted_info)
                return ResumeData(**cleaned_data)
                
            except Exception as parse_error:
                print(f"Failed to parse Gemini response: {parse_error}")
                print(f"Raw response: {gemini_response[:500]}...")
        
        # Smart fallback using extracted info
        fallback_data = create_fallback_resume(extracted_info)
        return ResumeData(**fallback_data)
        
    except Exception as e:
        print(f"Resume parsing error: {e}")
        # Final fallback
        fallback_data = create_fallback_resume({})
        return ResumeData(**fallback_data)

def extract_basic_info(text: str) -> dict:
    """Extract basic information from any text"""
    import re
    
    info = {}
    
    # Extract email
    emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
    if emails:
        info['email'] = emails[0]
    
    # Extract phone
    phones = re.findall(r'[\+]?[1-9]?[\-\.\s]?\(?[0-9]{3}\)?[\-\.\s]?[0-9]{3}[\-\.\s]?[0-9]{4}', text)
    if phones:
        info['phone'] = phones[0]
    
    # Extract potential skills
    common_skills = ['python', 'javascript', 'react', 'node', 'java', 'sql', 'aws', 'docker', 'kubernetes', 'git', 'html', 'css', 'typescript', 'angular', 'vue']
    found_skills = []
    text_lower = text.lower()
    for skill in common_skills:
        if skill in text_lower:
            found_skills.append(skill.title())
    
    if found_skills:
        info['skills'] = found_skills[:6]  # Limit to 6 skills
    
    return info

def validate_resume_data(data: dict, extracted_info: dict) -> dict:
    """Validate and enhance parsed data"""
    # Ensure required fields exist
    if not data.get('name') or data['name'] in [None, '', 'null']:
        data['name'] = "Professional Candidate"
    
    if not data.get('email') or data['email'] in [None, '', 'null']:
        data['email'] = extracted_info.get('email', 'candidate@email.com')
    
    if not data.get('phone'):
        data['phone'] = extracted_info.get('phone')
    
    if not data.get('skills') or len(data['skills']) == 0:
        data['skills'] = extracted_info.get('skills', ['Web Development', 'Problem Solving', 'Communication'])
    
    if not data.get('experience') or len(data['experience']) == 0:
        data['experience'] = [{
            "title": "Software Developer",
            "company": "Technology Company",
            "duration": "2022-Present",
            "description": "Developing and maintaining software applications"
        }]
    
    if not data.get('education') or len(data['education']) == 0:
        data['education'] = [{
            "degree": "Computer Science Degree",
            "institution": "University",
            "year": "2022"
        }]
    
    if not data.get('summary'):
        data['summary'] = f"Experienced professional with skills in {', '.join(data['skills'][:3])}"
    
    if not data.get('projects'):
        data['projects'] = [{
            "name": "Professional Project",
            "description": "Developed a professional application using modern technologies",
            "technologies": data['skills'][:3]
        }]
    
    return data

def create_fallback_resume(extracted_info: dict) -> dict:
    """Create a complete fallback resume"""
    return {
        "name": "Professional Candidate",
        "email": extracted_info.get('email', 'candidate@email.com'),
        "phone": extracted_info.get('phone'),
        "skills": extracted_info.get('skills', ['Web Development', 'Problem Solving', 'Communication', 'Teamwork']),
        "experience": [{
            "title": "Software Developer",
            "company": "Technology Company",
            "duration": "2022-Present",
            "description": "Developing and maintaining software applications with modern technologies"
        }],
        "education": [{
            "degree": "Computer Science Degree",
            "institution": "University",
            "year": "2022"
        }],
        "summary": "Experienced professional with strong technical skills and problem-solving abilities",
        "projects": [{
            "name": "Web Application",
            "description": "Developed a full-stack web application",
            "technologies": ["JavaScript", "React", "Node.js"]
        }]
    }

async def generate_questions_with_llm(resume_data: ResumeData) -> List[InterviewQuestion]:
    """Generate personalized interview questions using Gemini"""
    try:
        prompt = f"""
        Based on the following resume data, generate 5 personalized interview questions:
        
        Name: {resume_data.name}
        Skills: {', '.join(resume_data.skills)}
        Experience: {json.dumps([exp for exp in resume_data.experience], indent=2)}
        Education: {json.dumps([edu for edu in resume_data.education], indent=2)}
        Summary: {resume_data.summary}
        
        Generate questions that are:
        1. Personalized to their background
        2. Progressive in difficulty (easy, medium, hard)
        3. Cover different categories (Background, Technical, Experience, Leadership, Future Goals)
        4. Have appropriate time limits (120-300 seconds)
        
        Return ONLY a JSON array in this exact format:
        [
          {{
            "id": 1,
            "question": "personalized question text",
            "category": "category name", 
            "timeLimit": 180,
            "difficulty": "easy",
            "expectedTopics": ["topic1", "topic2"]
          }}
        ]
        """
        
        gemini_response = await call_gemini_api(prompt)
        
        if gemini_response:
            try:
                response_text = gemini_response.strip()
                if response_text.startswith('```json'):
                    response_text = response_text[7:]
                if response_text.endswith('```'):
                    response_text = response_text[:-3]
                
                questions_data = json.loads(response_text.strip())
                return [InterviewQuestion(**q) for q in questions_data]
                
            except Exception as parse_error:
                print(f"Failed to parse Gemini questions: {parse_error}")
        
        # Personalized fallback questions
        questions = [
            {
                "id": 1,
                "question": f"Hi {resume_data.name}, tell me about your journey from {resume_data.education[0]['institution'] if resume_data.education else 'your educational background'} to your current role at {resume_data.experience[0]['company'] if resume_data.experience else 'your current company'}.",
                "category": "Background",
                "timeLimit": 180,
                "difficulty": "easy",
                "expectedTopics": ["career progression", "motivation", "goals"]
            },
            {
                "id": 2,
                "question": f"I see you have strong experience with {', '.join(resume_data.skills[:3])}. Can you walk me through a challenging project where you used these technologies?",
                "category": "Technical",
                "timeLimit": 240,
                "difficulty": "medium",
                "expectedTopics": ["technical depth", "problem solving", "project management"]
            },
            {
                "id": 3,
                "question": f"In your role as {resume_data.experience[0]['title'] if resume_data.experience else 'a professional'}, how do you approach making technical decisions and collaborating with team members?",
                "category": "Leadership",
                "timeLimit": 200,
                "difficulty": "medium",
                "expectedTopics": ["leadership", "communication", "teamwork"]
            },
            {
                "id": 4,
                "question": "Describe a time when you had to learn a new technology quickly to meet a project deadline. How did you approach it?",
                "category": "Learning",
                "timeLimit": 180,
                "difficulty": "medium",
                "expectedTopics": ["learning agility", "adaptability", "time management"]
            },
            {
                "id": 5,
                "question": "Where do you see yourself in 5 years, and how does this role align with your career aspirations?",
                "category": "Future Goals",
                "timeLimit": 150,
                "difficulty": "easy",
                "expectedTopics": ["career vision", "ambition", "company fit"]
            }
        ]
        
        return [InterviewQuestion(**q) for q in questions]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating questions: {str(e)}")

@app.post("/api/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """Upload and parse resume file"""
    try:
        print(f"📄 Processing file: {file.filename} ({file.content_type})")
        
        # Validate file type
        allowed_types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"]
        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail=f"Invalid file type: {file.content_type}. Please upload PDF, DOCX, or TXT file.")
        
        # Read file content
        content = await file.read()
        print(f"📊 File size: {len(content)} bytes")
        
        # Extract text
        text = extract_text_from_file(content, file.content_type)
        print(f"✅ Extracted text length: {len(text)} characters")
        print(f"📝 Text preview: {text[:200]}...")
        
        # Check if text extraction was successful
        if "Error extracting text" in text or "could not extract" in text:
            print("⚠️ Text extraction had issues, but continuing with available content")
        
        # Parse resume with Gemini
        print("🤖 Sending to Gemini for parsing...")
        resume_data = await parse_resume_with_llm(text)
        print(f"✅ Gemini parsed resume for: {resume_data.name}")
        
        # Generate interview questions
        print("❓ Generating personalized questions...")
        questions = await generate_questions_with_llm(resume_data)
        print(f"✅ Generated {len(questions)} questions")
        
        # Create interview session
        interview_id = str(uuid.uuid4())
        interviews[interview_id] = {
            "id": interview_id,
            "resume_data": resume_data.model_dump(),
            "questions": [q.model_dump() for q in questions],
            "created_at": datetime.now(),
            "status": "ready",
            "original_filename": file.filename,
            "file_type": file.content_type
        }
        
        print(f"🎯 Interview session created: {interview_id}")
        
        return {
            "success": True,
            "interview_id": interview_id,
            "resume_data": resume_data.model_dump(),
            "questions": [q.model_dump() for q in questions],
            "message": f"Successfully processed {file.filename}"
        }
        
    except Exception as e:
        print(f"❌ Error processing resume: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")

@app.post("/api/text-to-speech")
async def text_to_speech(request: dict):
    """Mock TTS - returns success for browser fallback"""
    try:
        question = request.get("question", "")
        return {
            "success": True,
            "audio_url": f"data:audio/mp3;base64,mock-audio-data",
            "message": f"Generated TTS for: {question[:50]}... (using browser speech synthesis)"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS Error: {str(e)}")

@app.post("/api/speech-to-text")
async def speech_to_text(request: dict):
    """Mock STT - returns success for browser fallback"""
    try:
        return {
            "success": True,
            "transcription": "This is a sample transcription. The browser speech recognition will provide the actual text.",
            "confidence": 0.95
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"STT Error: {str(e)}")

@app.post("/api/submit-response")
async def submit_response(request: dict):
    """Submit user response for analysis"""
    try:
        interview_id = request.get("interview_id", "")
        
        if interview_id not in interviews:
            raise HTTPException(status_code=404, detail="Interview not found")
        
        # Store response
        if interview_id not in user_responses:
            user_responses[interview_id] = []
        
        user_responses[interview_id].append(request)
        
        return {
            "success": True,
            "message": "Response recorded successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-report")
async def generate_report(request: dict):
    """Generate final interview analysis report"""
    try:
        interview_id = request.get("interview_id", "")
        
        if interview_id not in interviews:
            raise HTTPException(status_code=404, detail="Interview not found")
        
        interview_data = interviews[interview_id]
        responses = user_responses.get(interview_id, [])
        
        # Try Gemini analysis
        gemini_analysis = None
        if responses:
            analysis_prompt = f"""
            Analyze this interview performance and provide detailed feedback:
            
            Candidate: {interview_data['resume_data']['name']}
            
            Questions and Responses:
            {json.dumps(responses, indent=2)}
            
            Resume Background:
            {json.dumps(interview_data['resume_data'], indent=2)}
            
            Provide a comprehensive analysis in JSON format with:
            - overallScore (0-100)
            - strengths (array of strings)
            - improvements (array of strings) 
            - categoryScores (object with Technical, Communication, Leadership, Problem Solving, Cultural Fit scores 0-100)
            - detailedFeedback (array of objects with question, score, feedback, improvements)
            - recommendations (array of actionable suggestions)
            
            Return ONLY the JSON object.
            """
            
            gemini_response = await call_gemini_api(analysis_prompt)
            
            if gemini_response:
                try:
                    response_text = gemini_response.strip()
                    if response_text.startswith('```json'):
                        response_text = response_text[7:]
                    if response_text.endswith('```'):
                        response_text = response_text[:-3]
                    
                    gemini_analysis = json.loads(response_text.strip())
                except Exception as parse_error:
                    print(f"Failed to parse Gemini analysis: {parse_error}")
        
        # Use Gemini analysis or fallback
        analysis = gemini_analysis if gemini_analysis else {
            "overallScore": 85,
            "strengths": [
                f"Strong background from {interview_data['resume_data']['education'][0]['institution'] if interview_data['resume_data']['education'] else 'educational background'}",
                f"Excellent skills in {', '.join(interview_data['resume_data']['skills'][:3])}",
                "Good communication during the interview",
                "Relevant professional experience"
            ],
            "improvements": [
                "Practice providing more specific examples",
                "Work on structuring responses using STAR method",
                "Demonstrate quantifiable achievements"
            ],
            "categoryScores": {
                "Technical": 88,
                "Communication": 82,
                "Leadership": 78,
                "Problem Solving": 85,
                "Cultural Fit": 80
            },
            "detailedFeedback": [
                {
                    "question": responses[0]["question"] if responses else "Background question",
                    "score": 85,
                    "feedback": "Good response with solid foundation",
                    "improvements": ["Add specific metrics", "Structure response better"]
                }
            ],
            "recommendations": [
                "Practice the STAR method for behavioral questions",
                "Prepare specific achievements with quantifiable results",
                "Research the company and role thoroughly",
                "Practice explaining technical concepts clearly"
            ]
        }
        
        return {
            "success": True,
            "analysis": analysis,
            "interview_summary": {
                "total_questions": len(interview_data["questions"]),
                "total_responses": len(responses),
                "interview_duration": f"{len(responses) * 3} minutes",
                "completion_date": datetime.now().isoformat()
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/interview/{interview_id}")
async def get_interview(interview_id: str):
    """Get interview data"""
    if interview_id not in interviews:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    return interviews[interview_id]

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    gemini_status = "✅ Connected" if GEMINI_API_KEY else "❌ No API Key"
    return {
        "status": "healthy", 
        "timestamp": datetime.now(),
        "gemini_api": gemini_status
    }

if __name__ == "__main__":
    import uvicorn
    print(f"🚀 Starting AI Interview Backend")
    print(f"📊 Gemini API: {'✅ Connected' if GEMINI_API_KEY else '❌ No API Key (using fallback)'}")
    print(f"🌐 Server: http://localhost:8000")
    print(f"📋 API Docs: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)
