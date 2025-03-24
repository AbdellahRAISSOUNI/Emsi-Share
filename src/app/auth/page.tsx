"use client";

import Layout from "@/components/Layout";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { 
      when: "beforeChildren",
      staggerChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

export default function AuthPage() {
  const [mounted, setMounted] = useState(false);

  // Handle hydration issues with animations
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <Layout>
      <div className="relative min-h-[80vh] flex items-center justify-center py-16 px-4">
        {/* Background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/90 via-white/80 to-green-50/90 -z-10" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-[10%] w-64 h-64 bg-green-400 rounded-full opacity-10 blur-xl -z-10"></div>
        <div className="absolute bottom-20 left-[10%] w-72 h-72 bg-emerald-300 rounded-full opacity-10 blur-xl -z-10"></div>
        
        <motion.div 
          className="w-full max-w-4xl"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div className="text-center mb-12" variants={itemVariants}>
            <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 via-green-600 to-green-500 mb-4">Welcome to EMSI-Share</h1>
            <p className="text-xl text-gray-600 max-w-xl mx-auto">
              Join our community to securely share and collaborate on important files
            </p>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-6 rounded-full"></div>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-8 px-4">
            {/* Login Card */}
            <motion.div 
              variants={itemVariants}
              className="group bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:shadow-green-100/50 hover:border-green-200 hover:-translate-y-2"
              whileHover={{ y: -8 }}
            >
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-10">
                <div className="text-center mb-6">
                  <div className="mx-auto bg-gradient-to-br from-green-100 to-green-50 rounded-full w-20 h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md group-hover:shadow-green-200/50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-green-800 text-center">Sign In</h2>
                <p className="text-gray-600 mt-2 text-center">Already have an account?</p>
              </div>
              <div className="p-10">
                <p className="text-gray-600 mb-8">Sign in to your existing account to access your files and continue sharing documents.</p>
                <Link 
                  href="/auth/login" 
                  className="group relative block w-full py-4 px-6 text-center text-lg font-medium bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl hover:from-green-500 hover:to-emerald-400 transition-all duration-300 shadow-md hover:shadow-lg overflow-hidden"
                >
                  <span className="relative z-10">Sign In</span>
                  <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
                  <span className="absolute right-5 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                </Link>
              </div>
            </motion.div>
            
            {/* Register Card */}
            <motion.div 
              variants={itemVariants}
              className="group bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:shadow-green-100/50 hover:border-green-200 hover:-translate-y-2"
              whileHover={{ y: -8 }}
            >
              <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-10">
                <div className="text-center mb-6">
                  <div className="mx-auto bg-gradient-to-br from-green-100 to-green-50 rounded-full w-20 h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md group-hover:shadow-green-200/50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-green-800 text-center">Create Account</h2>
                <p className="text-gray-600 mt-2 text-center">New to EMSI-Share?</p>
              </div>
              <div className="p-10">
                <p className="text-gray-600 mb-8">Create a new account to start sharing documents securely with your colleagues and friends.</p>
                <Link 
                  href="/auth/register" 
                  className="group relative block w-full py-4 px-6 text-center text-lg font-medium bg-white text-green-600 border-2 border-green-500 rounded-xl hover:bg-green-50 transition-all duration-300 shadow-sm hover:shadow-md overflow-hidden"
                >
                  <span className="relative z-10">Create Account</span>
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-500 to-emerald-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                  <span className="absolute right-5 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                </Link>
              </div>
            </motion.div>
          </div>
          
          {/* Return to home */}
          <motion.div variants={itemVariants} className="text-center mt-10">
            <Link 
              href="/" 
              className="inline-flex items-center text-green-600 hover:text-green-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Return to Home
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </Layout>
  );
} 