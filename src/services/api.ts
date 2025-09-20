const API_BASE_URL = 'http://localhost:8000/api';

export interface ResumeData {
  name: string;
  email: string;
  phone?: string;
  skills: string[];
  experience: Array<{
    title: string;
    company: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  summary: string;
  projects?: Array<{
    name: string;
    description: string;
    technologies: string[];
  }>;
}

export interface InterviewQuestion {
  id: number;
  question: string;
  category: string;
  timeLimit: number;
  difficulty: string;
  expectedTopics: string[];
}

export interface InterviewResponse {
  questionId: number;
  question: string;
  audioResponse: string;
  textResponse: string;
  responseTime: number;
  timestamp: string;
}

export interface InterviewAnalysis {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  categoryScores: Record<string, number>;
  detailedFeedback: Array<{
    question: string;
    score: number;
    feedback: string;
    improvements: string[];
  }>;
  recommendations: string[];
}

class ApiService {
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(error.detail || error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async uploadResume(file: File): Promise<{
    success: boolean;
    interview_id: string;
    resume_data: ResumeData;
    questions: InterviewQuestion[];
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload-resume`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Upload failed' }));
      throw new Error(error.detail || error.message || 'Resume upload failed');
    }

    return response.json();
  }

  async getQuestionAudio(question: string): Promise<{
    success: boolean;
    audio_url: string;
    message: string;
  }> {
    return this.makeRequest('/text-to-speech', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  }

  async convertSpeechToText(audioData: string): Promise<{
    success: boolean;
    transcription: string;
    confidence: number;
  }> {
    return this.makeRequest('/speech-to-text', {
      method: 'POST',
      body: JSON.stringify({ audio_data: audioData }),
    });
  }

  async submitResponse(interviewId: string, response: InterviewResponse): Promise<{
    success: boolean;
    message: string;
  }> {
    return this.makeRequest('/submit-response', {
      method: 'POST',
      body: JSON.stringify({
        interview_id: interviewId,
        ...response,
      }),
    });
  }

  async generateReport(interviewId: string): Promise<{
    success: boolean;
    analysis: InterviewAnalysis;
    interview_summary: {
      total_questions: number;
      total_responses: number;
      interview_duration: string;
      completion_date: string;
    };
  }> {
    return this.makeRequest('/generate-report', {
      method: 'POST',
      body: JSON.stringify({ interview_id: interviewId }),
    });
  }

  async getInterview(interviewId: string): Promise<{
    id: string;
    resume_data: ResumeData;
    questions: InterviewQuestion[];
    created_at: string;
    status: string;
  }> {
    return this.makeRequest(`/interview/${interviewId}`);
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest('/health');
  }
}

export const apiService = new ApiService();
