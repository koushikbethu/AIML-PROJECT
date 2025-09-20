import { useMemo, memo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Brain,
  Clock,
  Play,
  Award,
  Target,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Users,
  Eye
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const documents = useMemo(() => [
    { name: "Interview Reports", icon: "📊" },
    { name: "Voice Samples", icon: "🎤" },
    { name: "Behavioral Analysis", icon: "🧠" },
  ], []);

  const upcomingInterviews = useMemo(() => [
    {
      title: "AI Behavioral Interview - Leadership",
      type: "Behavioral Analysis",
      time: "Today, 2:30 PM",
      duration: "45 mins",
      status: "scheduled"
    },
    {
      title: "Technical Interview Prep Session", 
      type: "Practice Session",
      time: "Tomorrow, 10:00 AM",
      duration: "30 mins",
      status: "pending"
    }
  ], []);

  const interviewTypes = useMemo(() => [
    {
      title: "Behavioral Analysis",
      description: "AI-powered personality assessment",
      duration: "30-45 mins",
      difficulty: "Intermediate",
      icon: "🧠",
      color: "bg-blue-100 text-blue-700"
    },
    {
      title: "Communication Skills", 
      description: "Voice tone and clarity analysis",
      duration: "20-30 mins", 
      difficulty: "Beginner",
      icon: "🎤",
      color: "bg-green-100 text-green-700"
    },
    {
      title: "Leadership Assessment",
      description: "Situational leadership evaluation",
      duration: "45-60 mins",
      difficulty: "Advanced", 
      icon: "👑",
      color: "bg-purple-100 text-purple-700"
    }
  ], []);

  const notifications = [
    {
      id: 1,
      title: "Interview Completed",
      message: "Your behavioral analysis interview has been completed. View results now.",
      time: "2 hours ago"
    },
    {
      id: 2,
      title: "New AI Insights Available",
      message: "3 new insights based on your recent interview performance.",
      time: "1 day ago"
    },
    {
      id: 3,
      title: "Upcoming Interview Reminder",
      message: "You have a leadership assessment interview scheduled for tomorrow at 10:00 AM.",
      time: "2 days ago"
    }
  ];

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Welcome card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="bg-gradient-to-r from-purple-500 to-blue-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs opacity-80">completed 8 AI sessions</p>
                    <h2 className="text-lg font-bold">
                      Welcome, {profile?.full_name?.split(' ')[0] || user?.user_metadata?.full_name?.split(' ')[0] || "User"}!
                    </h2>
                    <h1 className="text-xl font-bold">Score: 87% Excellent</h1>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-white hover:bg-white hover:bg-opacity-20">
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Interviews */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Upcoming Interviews</CardTitle>
                    <Button variant="ghost" size="sm">View All</Button>
                  </div>
                  <CardDescription>Your scheduled AI interview sessions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {upcomingInterviews.map((interview, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{interview.title}</h4>
                          <p className="text-sm text-gray-500">{interview.type}</p>
                        </div>
                        <Badge variant={interview.status === 'scheduled' ? 'default' : 'secondary'}>
                          {interview.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{interview.time}</span>
                          </span>
                          <span>{interview.duration}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Brain className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-sm text-gray-600">AI Interviewer</span>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => navigate('/interview')}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Start Interview
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700 mt-4"
                    onClick={() => navigate('/interview')}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Start New Interview
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Interview Types */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Interview Types</CardTitle>
                    <Button variant="ghost" size="sm">View All</Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {interviewTypes.map((type, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3 hover:border-blue-200 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${type.color}`}>
                            <span className="text-lg">{type.icon}</span>
                          </div>
                          <div>
                            <h4 className="font-medium">{type.title}</h4>
                            <p className="text-sm text-gray-500">{type.description}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {type.difficulty}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-500">Duration</span>
                          <p className="font-medium">{type.duration}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Level</span>
                          <p className="font-medium">{type.difficulty}</p>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        onClick={() => navigate('/interview')}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Interview
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Progress Overview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Progress Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Communication</span>
                      <span>85%</span>
                    </div>
                    <Progress value={85} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Problem Solving</span>
                      <span>78%</span>
                    </div>
                    <Progress value={78} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Leadership</span>
                      <span>92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Completed Leadership Assessment</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Score improved by 15%</p>
                      <p className="text-xs text-gray-500">1 day ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Users className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Joined peer review session</p>
                      <p className="text-xs text-gray-500">3 days ago</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Documents */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Documents</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{doc.icon}</span>
                        <span className="text-sm font-medium">{doc.name}</span>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            {/* Performance Metrics */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="w-5 h-5" />
                    <span>Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">87%</div>
                    <p className="text-sm text-gray-600 mb-4">Overall Score</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center space-x-2">
                        <Brain className="w-4 h-4 text-purple-500" />
                        <span>Behavioral Skills</span>
                      </span>
                      <span className="font-medium">85%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center space-x-2">
                        <Target className="w-4 h-4 text-green-500" />
                        <span>Confidence Level</span>
                      </span>
                      <span className="font-medium">90%</span>
                    </div>
                  </div>
                  
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <Play className="w-4 h-4 mr-2" />
                    Continue Training
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Memoize the entire component to prevent unnecessary re-renders
export default memo(Dashboard);
