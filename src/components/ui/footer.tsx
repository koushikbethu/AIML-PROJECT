import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Zap, Github, Twitter, Linkedin, Mail, Mic, Brain, Play, Users } from "lucide-react";

export const Footer = () => {
  const footerSections = [
    {
      title: "Platform",
      links: [
        { name: "AI Interviewer", href: "#features", icon: Brain },
        { name: "Voice Analysis", href: "#features", icon: Mic },
        { name: "Practice Sessions", href: "/signup", icon: Play },
        { name: "Progress Tracking", href: "/dashboard", icon: Users },
      ],
    },
    {
      title: "Interview Types",
      links: [
        { name: "Behavioral Questions", href: "#" },
        { name: "Leadership Skills", href: "#" },
        { name: "Communication", href: "#" },
        { name: "Problem Solving", href: "#" },
      ],
    },
    {
      title: "Resources",
      links: [
        { name: "Interview Tips", href: "#" },
        { name: "STAR Method Guide", href: "#" },
        { name: "Success Stories", href: "#" },
        { name: "Help Center", href: "#" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", href: "#" },
        { name: "Careers", href: "#" },
        { name: "Blog", href: "#" },
        { name: "Contact", href: "#" },
      ],
    },
  ];

  const socialLinks = [
    { icon: Github, href: "#", label: "GitHub" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Mail, href: "#", label: "Email" },
  ];

  return (
    <footer className="bg-gradient-to-br from-slate-50 to-purple-50 border-t border-purple-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Newsletter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 mb-16"
        >
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Ace Your Next Interview?
            </h3>
            <p className="text-purple-100 mb-6">
              Get interview tips, practice questions, and AI insights delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg border-0 focus:ring-2 focus:ring-purple-300 focus:outline-none"
              />
              <button className="bg-white text-purple-600 px-6 py-3 rounded-lg font-medium hover:bg-purple-50 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-6 gap-8">
          {/* Brand Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Behav</span>
            </Link>
            <p className="text-gray-600 mb-6 max-w-md leading-relaxed">
              Master behavioral interviews with AI-powered practice sessions, 
              real-time voice analysis, and personalized feedback to land your dream job.
            </p>
            <div className="flex space-x-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-lg bg-white border border-purple-100 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all flex items-center justify-center shadow-sm"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Links Sections */}
          {footerSections.map((section, sectionIndex) => (
            <motion.div
              key={sectionIndex}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: sectionIndex * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h3 className="font-semibold text-gray-900 mb-4">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    {link.href.startsWith('/') ? (
                      <Link
                        to={link.href}
                        className="flex items-center space-x-2 text-gray-600 hover:text-purple-600 transition-colors group"
                      >
                        {link.icon && <link.icon className="w-4 h-4 group-hover:text-purple-600" />}
                        <span>{link.name}</span>
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="flex items-center space-x-2 text-gray-600 hover:text-purple-600 transition-colors group"
                      >
                        {link.icon && <link.icon className="w-4 h-4 group-hover:text-purple-600" />}
                        <span>{link.name}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-16 pt-8 border-t border-purple-200 flex flex-col lg:flex-row justify-between items-center"
        >
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-6">
            <p className="text-gray-600 text-sm">
              © 2024 Behav AI. All rights reserved.
            </p>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Made with</span>
              <span className="text-red-500">♥</span>
              <span>for job seekers worldwide</span>
            </div>
          </div>
          <div className="flex items-center space-x-6 mt-4 lg:mt-0">
            <Link
              to="/privacy"
              className="text-gray-600 hover:text-purple-600 transition-colors text-sm font-medium"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-gray-600 hover:text-purple-600 transition-colors text-sm font-medium"
            >
              Terms of Service
            </Link>
            <a
              href="#"
              className="text-gray-600 hover:text-purple-600 transition-colors text-sm font-medium"
            >
              Cookie Policy
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};