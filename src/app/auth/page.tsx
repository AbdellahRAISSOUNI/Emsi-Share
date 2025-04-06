"use client";

import Link from "next/link";
import Image from "next/image";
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

// Custom green color for consistency
const customGreen = "#049434";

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
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* Custom Auth Header - Only shows platform name */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            {/* Logo Icon */}
            <motion.div 
              className="relative mr-2 sm:mr-3 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Image 
                src="/Emsi-share.png" 
                alt="EMSI-Share Logo" 
                fill
                className="object-contain"
              />
            </motion.div>
            
            {/* Brand Name */}
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text"
               style={{ backgroundImage: `linear-gradient(to right, ${customGreen}, #06802e)` }}>
              EMSI-Share
            </h1>
            
            {/* Decorative Element */}
            <div className="ml-2 sm:ml-3 h-6 w-[1px] bg-gradient-to-b from-transparent via-green-300 to-transparent opacity-50"></div>
            <span className="ml-2 sm:ml-3 text-xs sm:text-sm font-medium text-gray-500">Auth Portal</span>
          </motion.div>
          
          {/* Go back home button at the top */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link 
              href="/" 
              className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-white bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-sm hover:shadow-md transition-all duration-300 text-sm sm:text-base"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Go back home
            </Link>
          </motion.div>
        </div>
        
        {/* Decorative gradient line */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
      </header>

      <div className="relative min-h-[85vh] flex items-center justify-center py-8 sm:py-16 px-4 mt-16 sm:mt-20 w-full max-w-full mx-auto">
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
          <motion.div className="text-center mb-8 sm:mb-12" variants={itemVariants}>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 via-green-600 to-green-500 mb-4">Welcome to EMSI-Share</h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-xl mx-auto">
              Join our community today
            </p>
            <div className="w-16 sm:w-24 h-1 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-4 sm:mt-6 rounded-full"></div>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 px-2 sm:px-4">
            {/* Login Card */}
            <motion.div 
              variants={itemVariants}
              className="group bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-green-100/50 transition-all duration-500 hover:shadow-2xl hover:shadow-green-200/40 hover:-translate-y-2"
              whileHover={{ y: -8 }}
            >
              <div className="relative p-6 sm:p-10 bg-gradient-to-b from-green-50/80 to-transparent">
                {/* Background pattern */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-100/70 to-transparent rounded-bl-full -z-10"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-emerald-100/50 to-transparent rounded-tr-full -z-10"></div>
                
                <div className="text-center mb-4 sm:mb-6">
                  <div className="mx-auto bg-gradient-to-br from-green-500/30 to-green-600/20 rounded-2xl w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-green-200/50 border border-green-200/60">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-green-500 text-center">Sign In</h2>
                <p className="text-gray-500 mt-2 text-center text-xs sm:text-sm">Already have an account?</p>
              </div>
              <div className="p-6 sm:p-10 pt-3 sm:pt-5">
                <p className="text-gray-600 mb-6 sm:mb-8 text-xs sm:text-sm">Sign in to your existing account to access your files and continue sharing documents.</p>
                <Link 
                  href="/auth/login" 
                  className="group relative block w-full py-3 sm:py-4 px-6 text-center text-base sm:text-lg font-medium rounded-xl transition-all duration-300 overflow-hidden"
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-green-600 to-green-500 group-hover:from-green-500 group-hover:to-green-400"></span>
                  <span className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-br from-transparent to-black/10"></span>
                  <span className="relative flex items-center justify-center text-white gap-2">
                    Sign In
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-0 group-hover:w-5 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-400 to-green-300 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out origin-left"></span>
                </Link>
              </div>
            </motion.div>
            
            {/* Register Card */}
            <motion.div 
              variants={itemVariants}
              className="group bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-green-100/50 transition-all duration-500 hover:shadow-2xl hover:shadow-green-200/40 hover:-translate-y-2"
              whileHover={{ y: -8 }}
            >
              <div className="relative p-6 sm:p-10 bg-gradient-to-b from-green-50/80 to-transparent">
                {/* Background pattern */}
                <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-green-100/70 to-transparent rounded-br-full -z-10"></div>
                <div className="absolute bottom-0 right-0 w-20 h-20 bg-gradient-to-tl from-emerald-100/50 to-transparent rounded-tl-full -z-10"></div>
                
                <div className="text-center mb-4 sm:mb-6">
                  <div className="mx-auto bg-gradient-to-br from-green-500/30 to-green-600/20 rounded-2xl w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-green-200/50 border border-green-200/60">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600 text-center">Create Account</h2>
                <p className="text-gray-500 mt-2 text-center text-xs sm:text-sm">New to EMSI-Share?</p>
              </div>
              <div className="p-6 sm:p-10 pt-3 sm:pt-5">
                <p className="text-gray-600 mb-6 sm:mb-8 text-xs sm:text-sm">Create a new account to start sharing documents securely with your colleagues and friends.</p>
                <Link 
                  href="/auth/register" 
                  className="group relative block w-full py-3 sm:py-4 px-6 text-center text-base sm:text-lg font-medium rounded-xl transition-all duration-300 overflow-hidden border border-green-500/30"
                >
                  <span className="absolute inset-0 w-0 bg-gradient-to-r from-green-50 to-emerald-50 group-hover:w-full transition-all duration-500 ease-out -z-10"></span>
                  <span className="relative flex items-center justify-center text-green-600 gap-2">
                    Create Account
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-0 group-hover:w-5 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-500 to-emerald-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out origin-left"></span>
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
} 