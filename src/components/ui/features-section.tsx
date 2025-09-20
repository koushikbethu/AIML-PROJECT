import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Mic, 
  Brain, 
  Zap, 
  Shield, 
  Clock, 
  Globe,
  ArrowRight,
  CheckCircle
} from "lucide-react";
import voiceImage from "@/assets/voice-waveform.jpg";
import dashboardImage from "@/assets/dashboard-preview.jpg";

export const FeaturesSection = () => {
  const features = [
    {
      icon: Mic,
      title: "Voice Analysis",
      description: "Real-time analysis of tone, pace, clarity, and confidence levels during interviews.",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: Brain,
      title: "AI Interviewer",
      description: "Practice with our intelligent AI that asks behavioral questions and provides feedback.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Zap,
      title: "Instant Feedback",
      description: "Get immediate insights on your performance with actionable improvement suggestions.",
      gradient: "from-yellow-500 to-orange-500"
    },
    {
      icon: Shield,
      title: "STAR Method",
      description: "Master the Situation, Task, Action, Result framework with guided practice sessions.",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      icon: Clock,
      title: "Progress Tracking",
      description: "Monitor your improvement over time with detailed analytics and performance metrics.",
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      icon: Globe,
      title: "Interview Types",
      description: "Practice leadership, teamwork, problem-solving, and communication scenarios.",
      gradient: "from-teal-500 to-blue-500"
    }
  ];

  const benefits = [
    "Improve interview performance by 85%",
    "Build confidence with AI practice sessions",
    "Master behavioral question frameworks",
    "Get hired faster with data-driven insights"
  ];

  return (
    <section id="features" className="py-20 bg-gradient-to-br from-muted/30 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center px-4 py-2 rounded-full glass mb-6">
            <Brain className="w-4 h-4 mr-2 text-primary" />
            <span className="text-sm font-medium">Powerful Features</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
            Everything you need for{" "}
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Interview Success</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Comprehensive AI-powered behavioral interview platform designed to help you 
            practice, improve, and ace your next job interview.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Card className="card-3d group cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-4`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4 flex items-center text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm font-medium">Learn more</span>
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Feature Showcase */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Voice Processing */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="glass-card p-2 rounded-2xl">
              <img
                src={voiceImage}
                alt="Voice Waveform Visualization"
                className="w-full h-auto rounded-xl"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-3xl font-bold mb-6">
              Advanced <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Voice Analysis</span>
            </h3>
            <p className="text-lg text-muted-foreground mb-8">
              Get real-time feedback on your speaking patterns, tone, and delivery 
              to improve your interview communication skills.
            </p>
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="flex items-center"
                >
                  <CheckCircle className="w-5 h-5 text-success mr-3" />
                  <span>{benefit}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Dashboard */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="lg:order-last"
          >
            <h3 className="text-3xl font-bold mb-6">
              Intelligent <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Progress Tracking</span>
            </h3>
            <p className="text-lg text-muted-foreground mb-8">
              Track your interview performance over time with detailed analytics 
              and personalized improvement recommendations.
            </p>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
                  <Clock className="w-4 h-4 text-purple-600" />
                </div>
                <span>Real-time interview performance tracking</span>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
                  <Brain className="w-4 h-4 text-purple-600" />
                </div>
                <span>AI-powered behavioral insights</span>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
                  <Zap className="w-4 h-4 text-purple-600" />
                </div>
                <span>Personalized improvement recommendations</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="lg:order-first"
          >
            <div className="glass-card p-2 rounded-2xl">
              <img
                src={dashboardImage}
                alt="Dashboard Preview"
                className="w-full h-auto rounded-xl"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};