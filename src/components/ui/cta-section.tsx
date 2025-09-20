import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mic, Users, TrendingUp, Brain } from "lucide-react";

export const CTASection = () => {
  const stats = [
    { icon: Users, value: "10,000+", label: "Job Seekers" },
    { icon: Brain, value: "92%", label: "Success Rate" },
    { icon: TrendingUp, value: "85%", label: "Improvement" },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-primary opacity-5" />
      <div className="absolute inset-0 mesh-gradient opacity-20" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main CTA Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 border border-purple-200 mb-8">
              <Mic className="w-4 h-4 mr-2 text-purple-600" />
              <span className="text-sm font-medium text-purple-800">Ready to Excel?</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Land Your Dream Job with{" "}
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Behav AI</span>
            </h2>

            <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto">
              Join thousands of professionals who have improved their interview skills 
              with our AI-powered platform. Start practicing today.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg group text-lg px-8 py-4" asChild>
                <Link to="/signup">
                  Start Free Practice
                  <Mic className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="border-purple-200 text-purple-700 hover:bg-purple-50 text-lg px-8 py-4">
                Watch Demo
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {stat.value}
                </div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              viewport={{ once: true }}
              className="mt-16 p-6 glass-card rounded-2xl"
            >
              <p className="text-sm text-muted-foreground mb-4">
                Trusted by job seekers at top companies
              </p>
              <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
                {/* Company placeholders */}
                <div className="text-lg font-bold text-gray-400">Google</div>
                <div className="text-lg font-bold text-gray-400">Microsoft</div>
                <div className="text-lg font-bold text-gray-400">Amazon</div>
                <div className="text-lg font-bold text-gray-400">Meta</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};