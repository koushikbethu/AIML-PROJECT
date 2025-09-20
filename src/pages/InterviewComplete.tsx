import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  MicOff, 
  Camera, 
  CameraOff, 
  PhoneOff, 
  Clock,
  User,
  Brain,
  Play,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Upload,
  CheckCircle,
  AlertCircle,
  Loader2,
  Star,
  FileText,
  Square,
  Pause
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { apiService, ResumeData, InterviewQuestion } from "../services/api";
import { useAudioRecording } from "../hooks/useAudioRecording";
import { useTextToSpeech } from "../hooks/useTextToSpeech";

// Using types from API service

export default function InterviewComplete() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  
  // Interview states
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300);
  const [isRecording, setIsRecording] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [userResponse, setUserResponse] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [currentTranscription, setCurrentTranscription] = useState("");
  const [responses, setResponses] = useState<Array<{
    questionId: number;
    question: string;
    audioResponse: string;
    textResponse: string;
    responseTime: number;
    timestamp: string;
  }>>([]);
  
  // Video states
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  
  // Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const questionStartTime = useRef<number>(0);
  
  // Audio hooks
  const audioRecording = useAudioRecording();
  const textToSpeech = useTextToSpeech();

  const [questions, setQuestions] = useState<InterviewQuestion[]>([
    {
      id: 1,
      question: "Tell me about yourself and your professional background.",
      category: "Introduction",
      timeLimit: 300,
      followUp: "What motivated you to pursue this career path?"
    },
    {
      id: 2,
      question: "Describe a challenging project you've worked on recently.",
      category: "Experience", 
      timeLimit: 240,
      followUp: "How did you overcome the main obstacles?"
    },
    {
      id: 3,
      question: "What are your key technical skills and how do you stay updated?",
      category: "Technical",
      timeLimit: 180,
      followUp: "Can you give an example of how you applied these skills?"
    }
  ]);

  // Initialize camera
  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
      }
    };

    if (resumeUploaded) {
      initCamera();
    }

    return () => {
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [resumeUploaded]);

  // Timer effect
  useEffect(() => {
    if (interviewStarted && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleNextQuestion();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [interviewStarted, timeLeft]);

  const processResumeFile = useCallback(async (file: File) => {
    if (file) {
      console.log('Processing file:', file.name, file.size, file.type);
      setIsParsingResume(true);
      setParseProgress(0);
      
      try {
        // Real progress tracking
        const progressInterval = setInterval(() => {
          setParseProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return prev;
            }
            return prev + Math.random() * 10 + 5;
          });
        }, 150);

        // Upload and process resume with backend
        const response = await apiService.uploadResume(file);
        
        clearInterval(progressInterval);
        setParseProgress(100);
        
        console.log('Backend response:', response);
        
        if (response.success) {
          setInterviewId(response.interview_id);
          setResumeData(response.resume_data);
          setQuestions(response.questions);
          
          setTimeout(() => {
            setIsParsingResume(false);
            setResumeUploaded(true);
            console.log('Resume upload complete!');
          }, 800);
        } else {
          throw new Error('Resume processing failed');
        }
        
      } catch (error) {
        console.error("Error parsing resume:", error);
        setIsParsingResume(false);
        alert(error instanceof Error ? error.message : 'Resume processing failed');
      }
    }
  }, []);

  const handleResumeUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    console.log('File input changed:', file);
    
    if (file) {
      // Validate file size (10MB limit)
      const maxSize = 10 * 1024 * 1024; // 10MB in bytes
      
      if (file.size > maxSize) {
        alert('File size must be less than 10MB. Please choose a smaller file.');
        // Clear the input
        if (event.target) {
          event.target.value = '';
        }
        return;
      }
      
      console.log('Processing file from input...');
      await processResumeFile(file);
    } else {
      console.log('No file selected');
    }
  }, [processResumeFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const file = files[0];
    
    console.log('File dropped:', file);

    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];
      
      const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      // Check file size (10MB limit)
      const maxSize = 10 * 1024 * 1024; // 10MB in bytes
      
      if (file.size > maxSize) {
        alert('File size must be less than 10MB. Please choose a smaller file.');
        return;
      }
      
      console.log('File type:', file.type, 'Extension:', fileExtension);
      
      if (allowedTypes.includes(file.type) || allowedExtensions.includes(fileExtension)) {
        console.log('File validation passed, processing...');
        await processResumeFile(file);
      } else {
        console.log('File validation failed');
        alert('Please upload a PDF, DOC, DOCX, or TXT file.');
      }
    } else {
      console.log('No file in drop event');
    }
  }, [processResumeFile]);

  const handleStartInterview = async () => {
    setInterviewStarted(true);
    setIsRecording(true);
    setTimeLeft(questions[0]?.timeLimit || 300);
    questionStartTime.current = Date.now();
    
    // AI speaks the first question
    const currentQuestionText = questions[0]?.question;
    if (currentQuestionText) {
      setAiSpeaking(true);
      try {
        await textToSpeech.speak(currentQuestionText);
        setAiSpeaking(false);
      } catch (error) {
        console.error('TTS error:', error);
        setAiSpeaking(false);
      }
    }
  };

  const handleNextQuestion = async () => {
    // Save current response if user was recording
    if (audioRecording.audioBlob && interviewId) {
      await saveCurrentResponse();
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setTimeLeft(questions[currentQuestion + 1]?.timeLimit || 300);
      setUserResponse("");
      setCurrentTranscription("");
      questionStartTime.current = Date.now();
      
      // AI speaks the new question
      const nextQuestionText = questions[currentQuestion + 1]?.question;
      if (nextQuestionText) {
        setAiSpeaking(true);
        try {
          await textToSpeech.speak(nextQuestionText);
          setAiSpeaking(false);
        } catch (error) {
          console.error('TTS error:', error);
          setAiSpeaking(false);
        }
      }
    } else {
      await handleEndInterview();
    }
  };

  const saveCurrentResponse = async () => {
    if (!interviewId || !audioRecording.audioBlob) return;
    
    try {
      // Transcribe audio to text
      const transcription = await audioRecording.transcribeAudio();
      const responseTime = Date.now() - questionStartTime.current;
      
      const response = {
        questionId: questions[currentQuestion].id,
        question: questions[currentQuestion].question,
        audioResponse: "base64-audio-data", // audioRecording.audioBlob converted to base64
        textResponse: transcription || currentTranscription,
        responseTime,
        timestamp: new Date().toISOString()
      };
      
      // Submit to backend
      await apiService.submitResponse(interviewId, response);
      
      // Add to local responses
      setResponses(prev => [...prev, response]);
      
      // Clear recording
      audioRecording.clearRecording();
      setCurrentTranscription("");
      
    } catch (error) {
      console.error('Error saving response:', error);
    }
  };

  const handleEndInterview = async () => {
    // Save final response
    if (audioRecording.audioBlob && interviewId) {
      await saveCurrentResponse();
    }
    
    setInterviewStarted(false);
    setIsRecording(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Generate final report
    if (interviewId) {
      try {
        const report = await apiService.generateReport(interviewId);
        console.log('Interview report:', report);
        
        // Navigate to results page (implement this later)
        // navigate(`/interview-results/${interviewId}`);
        alert(`Interview completed! Overall Score: ${report.analysis.overallScore}%`);
      } catch (error) {
        console.error('Error generating report:', error);
      }
    }
    
    navigate("/dashboard");
  };

  const handleUserRecording = async () => {
    if (audioRecording.isRecording) {
      // Stop recording and transcribe
      audioRecording.stopRecording();
      setIsUserSpeaking(false);
      
      // Auto-transcribe after a short delay
      setTimeout(async () => {
        const transcription = await audioRecording.transcribeAudio();
        if (transcription) {
          setCurrentTranscription(transcription);
        }
      }, 1000);
    } else {
      // Start recording
      try {
        await audioRecording.startRecording();
        setIsUserSpeaking(true);
      } catch (error) {
        console.error('Error starting recording:', error);
        alert('Could not access microphone. Please check permissions.');
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
      }
    }
  };

  const toggleCamera = () => {
    setIsCameraOff(!isCameraOff);
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isCameraOff;
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Pre-interview resume upload screen
  if (!resumeUploaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-xl p-8">
          <div className="text-center space-y-4 mb-6">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
              {isParsingResume ? (
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              ) : (
                <FileText className="w-8 h-8 text-white" />
              )}
            </div>
            <h1 className="text-2xl font-bold">
              {isParsingResume ? "Analyzing Resume..." : "Upload Your Resume"}
            </h1>
            <p className="text-gray-600">
              {isParsingResume 
                ? "Our AI is analyzing your resume and generating personalized interview questions."
                : "Upload your resume to get personalized interview questions based on your experience and skills."
              }
            </p>
          </div>
          
          <div className="space-y-6">
            {isParsingResume ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-lg font-medium text-gray-900 mb-2">
                    Processing Resume...
                  </div>
                  <Progress value={parseProgress} className="h-3" />
                  <div className="text-sm text-gray-500 mt-2">
                    {Math.round(parseProgress)}% Complete
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900">AI Analysis in Progress</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-xs text-purple-700">
                    <div className={parseProgress > 20 ? "text-green-600 flex items-center space-x-1" : "flex items-center space-x-1"}>
                      <CheckCircle className="w-3 h-3" />
                      <span>Extracting text content</span>
                    </div>
                    <div className={parseProgress > 40 ? "text-green-600 flex items-center space-x-1" : "flex items-center space-x-1"}>
                      <CheckCircle className="w-3 h-3" />
                      <span>Identifying skills and experience</span>
                    </div>
                    <div className={parseProgress > 60 ? "text-green-600 flex items-center space-x-1" : "flex items-center space-x-1"}>
                      <CheckCircle className="w-3 h-3" />
                      <span>Analyzing career progression</span>
                    </div>
                    <div className={parseProgress > 80 ? "text-green-600 flex items-center space-x-1" : "flex items-center space-x-1"}>
                      <CheckCircle className="w-3 h-3" />
                      <span>Generating personalized questions</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div 
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
                    isDragOver 
                      ? 'border-purple-500 bg-purple-50 scale-[1.02]' 
                      : 'border-gray-300 hover:border-purple-400 hover:bg-purple-25'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className={`transition-all duration-300 ${isDragOver ? 'scale-110' : ''}`}>
                    <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${
                      isDragOver ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <h3 className={`text-lg font-medium mb-2 transition-colors ${
                      isDragOver ? 'text-purple-900' : 'text-gray-900'
                    }`}>
                      {isDragOver ? 'Drop your resume here!' : 'Click or drag & drop your resume'}
                    </h3>
                    <p className={`transition-colors ${
                      isDragOver ? 'text-purple-700' : 'text-gray-500'
                    }`}>
                      Supports PDF, DOC, DOCX, TXT files up to 10MB
                    </p>
                    {isDragOver && (
                      <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-sm font-medium">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Ready to upload!
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
                    <Brain className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <strong>AI-Powered Analysis:</strong> Our AI will analyze your resume and create tailored interview questions.
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                    <Star className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="text-sm text-green-800">
                      <strong>Personalized Experience:</strong> Questions will be based on your specific background and skills.
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <strong>Privacy Notice:</strong> Your resume data is processed securely and not stored permanently.
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => navigate("/dashboard")}>
                    Cancel
                  </Button>
                  <div className="space-x-2">
                    <Button 
                      variant="ghost"
                      onClick={() => {
                        // Skip resume upload for testing
                        const mockData: ResumeData = {
                          name: "Test User",
                          email: "test@example.com",
                          skills: ["React", "TypeScript", "Node.js"],
                          experience: ["Developer at TechCorp"],
                          education: ["Computer Science Degree"],
                          summary: "Test resume for demo purposes"
                        };
                        setResumeData(mockData);
                        setResumeUploaded(true);
                      }}
                      className="text-sm"
                    >
                      Skip for Demo
                    </Button>
                    <Button 
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                      Choose File
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main interview interface - Zoom-like layout
  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-white font-medium">
              {isRecording ? "Recording" : "Ready"}
            </span>
          </div>
          {interviewStarted && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-white">
                <Clock className="w-4 h-4" />
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
              <div className="flex items-center space-x-2 text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm">Live Interview</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-white border-white">
            Question {currentQuestion + 1} of {questions.length}
          </Badge>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleEndInterview}
          >
            <PhoneOff className="w-4 h-4 mr-2" />
            End Interview
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Video Area */}
        <div className="flex-1 relative min-h-0">
          {/* AI Interviewer (Main Screen) */}
          <div className="h-full bg-gray-800 flex items-center justify-center relative overflow-hidden">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              style={{ display: 'none' }}
            />
            
            {/* AI Avatar */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600">
              <div className="text-center text-white px-4">
                <div className={`w-24 h-24 lg:w-32 lg:h-32 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 ${aiSpeaking ? 'animate-pulse' : ''}`}>
                  <Brain className="w-12 h-12 lg:w-16 lg:h-16" />
                </div>
                <h3 className="text-xl lg:text-2xl font-bold mb-2">AI Interviewer</h3>
                <p className="text-base lg:text-lg opacity-90">Sarah AI</p>
                {aiSpeaking && (
                  <div className="mt-4 flex items-center justify-center space-x-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                )}
              </div>
            </div>

            {/* Candidate Video (Picture-in-Picture) */}
            <div className="absolute bottom-4 right-4 w-48 h-36 lg:w-64 lg:h-48 bg-black rounded-lg overflow-hidden border-2 border-white shadow-lg">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
              {isCameraOff && (
                <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <User className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Camera Off</p>
                  </div>
                </div>
              )}
              <div className="absolute bottom-2 left-2 text-white text-xs bg-black bg-opacity-50 px-2 py-1 rounded">
                {resumeData?.name || "You"}
              </div>
            </div>

            {/* Video Controls */}
            <div className="absolute bottom-4 lg:bottom-6 left-1/2 transform -translate-x-1/2">
              <div className="flex items-center space-x-2 lg:space-x-4 bg-black bg-opacity-50 rounded-full px-4 lg:px-6 py-2 lg:py-3">
                <Button
                  size="sm"
                  variant={isMuted ? "destructive" : "secondary"}
                  onClick={toggleMute}
                  className="rounded-full w-10 h-10 lg:w-12 lg:h-12"
                >
                  {isMuted ? <MicOff className="w-4 h-4 lg:w-5 lg:h-5" /> : <Mic className="w-4 h-4 lg:w-5 lg:h-5" />}
                </Button>

                <Button
                  size="sm"
                  variant={isCameraOff ? "destructive" : "secondary"}
                  onClick={toggleCamera}
                  className="rounded-full w-10 h-10 lg:w-12 lg:h-12"
                >
                  {isCameraOff ? <CameraOff className="w-4 h-4 lg:w-5 lg:h-5" /> : <Camera className="w-4 h-4 lg:w-5 lg:h-5" />}
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSpeakerMuted(!speakerMuted)}
                  className="rounded-full w-10 h-10 lg:w-12 lg:h-12"
                >
                  {speakerMuted ? <VolumeX className="w-4 h-4 lg:w-5 lg:h-5" /> : <Volume2 className="w-4 h-4 lg:w-5 lg:h-5" />}
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="rounded-full w-10 h-10 lg:w-12 lg:h-12"
                >
                  {isFullscreen ? <Minimize className="w-4 h-4 lg:w-5 lg:h-5" /> : <Maximize className="w-4 h-4 lg:w-5 lg:h-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Interview Controls */}
        <div className="hidden md:flex md:w-80 lg:w-96 bg-white border-l border-gray-200 flex-col flex-shrink-0 overflow-hidden">
          {/* Current Question */}
          <div className="p-4 lg:p-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Current Question</h3>
              <Badge variant="secondary">
                {questions[currentQuestion]?.category}
              </Badge>
            </div>
            
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-gray-700 leading-relaxed">
                    {questions[currentQuestion]?.question}
                  </p>
                  {textToSpeech.isPlaying && (
                    <div className="mt-2 flex items-center space-x-2 text-blue-600">
                      <Volume2 className="w-4 h-4" />
                      <span className="text-sm">AI is speaking...</span>
                    </div>
                  )}
                </div>
                
                {/* User Response Section */}
                <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Your Response</h4>
                    <Button
                      onClick={handleUserRecording}
                      size="sm"
                      variant={audioRecording.isRecording ? "destructive" : "default"}
                      className="rounded-full"
                    >
                      {audioRecording.isRecording ? (
                        <>
                          <Square className="w-4 h-4 mr-2" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 mr-2" />
                          Start Recording
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {audioRecording.isRecording && (
                    <div className="flex items-center space-x-2 text-red-600">
                      <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                      <span className="text-sm">Recording your response...</span>
                    </div>
                  )}
                  
                  {currentTranscription && (
                    <div className="p-3 bg-white rounded border">
                      <p className="text-sm text-gray-700 italic">
                        "{currentTranscription}"
                      </p>
                    </div>
                  )}
                  
                  {audioRecording.audioUrl && (
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={audioRecording.playRecording}
                        size="sm"
                        variant="outline"
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Replay
                      </Button>
                      <Button
                        onClick={audioRecording.clearRecording}
                        size="sm"
                        variant="ghost"
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Time Remaining</span>
                    <span className="font-mono">{formatTime(timeLeft)}</span>
                  </div>
                  <Progress 
                    value={(timeLeft / (questions[currentQuestion]?.timeLimit || 300)) * 100} 
                    className="h-2"
                  />
                </div>

              {!interviewStarted ? (
                <Button 
                  onClick={handleStartInterview}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Interview
                </Button>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={handleNextQuestion}
                    className="flex-1"
                    disabled={currentQuestion >= questions.length - 1}
                  >
                    Next Question
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setTimeLeft(prev => prev + 60)}
                  >
                    +1 Min
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Candidate Profile */}
          {resumeData && (
            <div className="p-4 lg:p-6 border-b border-gray-200 flex-shrink-0">
              <h3 className="font-semibold text-gray-900 mb-4">Candidate Profile</h3>
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Name</h4>
                  <p className="text-sm text-gray-600">{resumeData.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Key Skills</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {resumeData.skills.slice(0, 4).map((skill, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {resumeData.skills.length > 4 && (
                      <Badge variant="secondary" className="text-xs">
                        +{resumeData.skills.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Summary</h4>
                  <p className="text-sm text-gray-600 line-clamp-3">{resumeData.summary}</p>
                </div>
              </div>
            </div>
          )}

          {/* Question Progress */}
          <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
            <h3 className="font-semibold text-gray-900 mb-4">Interview Progress</h3>
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div 
                  key={question.id}
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    index === currentQuestion 
                      ? 'border-purple-500 bg-purple-50' 
                      : index < currentQuestion
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">
                      Question {index + 1}
                    </span>
                    <Badge 
                      variant={
                        index === currentQuestion ? 'default' :
                        index < currentQuestion ? 'secondary' : 'outline'
                      }
                      className="text-xs"
                    >
                      {question.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {question.question}
                  </p>
                  {index < currentQuestion && (
                    <div className="flex items-center mt-2 text-green-600">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      <span className="text-xs">Completed</span>
                    </div>
                  )}
                  {index === currentQuestion && interviewStarted && (
                    <div className="flex items-center mt-2 text-purple-600">
                      <Clock className="w-3 h-3 mr-1" />
                      <span className="text-xs">In Progress</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Question Panel - Overlay */}
        <div className="md:hidden absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-h-48 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 text-sm">Current Question</h3>
              <Badge variant="secondary" className="text-xs">
                {questions[currentQuestion]?.category}
              </Badge>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-gray-700 text-sm leading-relaxed">
                  {questions[currentQuestion]?.question}
                </p>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Time: {formatTime(timeLeft)}</span>
                <span>Question {currentQuestion + 1} of {questions.length}</span>
              </div>
              
              <Progress 
                value={(timeLeft / (questions[currentQuestion]?.timeLimit || 300)) * 100} 
                className="h-1.5"
              />

              {!interviewStarted ? (
                <Button 
                  onClick={handleStartInterview}
                  size="sm"
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  <Play className="w-3 h-3 mr-2" />
                  Start Interview
                </Button>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextQuestion}
                    className="flex-1 text-xs"
                    disabled={currentQuestion >= questions.length - 1}
                  >
                    Next Question
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTimeLeft(prev => prev + 60)}
                    className="text-xs px-2"
                  >
                    +1m
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
