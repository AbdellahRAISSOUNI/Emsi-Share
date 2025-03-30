"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRef } from 'react';
import { useInView } from 'react-intersection-observer';

export default function About() {
  const [featuresRef, featuresInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [infoRef, infoInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [ctaRef, ctaInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  // Features with icons and descriptions
  const features = [
    {
      title: "User-Friendly Interface",
      description: "Simple and intuitive design makes file sharing a breeze for all users.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      ),
    },
    {
      title: "Secure Storage",
      description: "Your files are encrypted and securely stored with industry-standard protocols.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
    {
      title: "Easy File Management",
      description: "Organize, search, and manage your files efficiently with intuitive controls.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: "Quick Transfers",
      description: "Fast uploads and downloads for files of all sizes and types.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      title: "Access Control",
      description: "Control who can access your files with fine-grained permissions.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: "Privacy Focused",
      description: "We prioritize your privacy and data protection at every step.",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16 px-4 relative">
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none"></div>
      
      {/* Animated blobs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-300/10 rounded-full opacity-30 transform translate-x-1/3 -translate-y-1/3 blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-400/10 rounded-full opacity-30 transform -translate-x-1/3 translate-y-1/3 blur-3xl"></div>
      
      {/* Back button */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto mb-8"
      >
        <Link 
          href="/" 
          className="inline-flex items-center text-green-600 hover:text-green-700 font-medium transition-colors group"
        >
          <svg 
            className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-200" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>
      </motion.div>
      
      <div className="max-w-7xl mx-auto">
        {/* Hero section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-block mb-4"
          >
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-5xl font-bold mb-4"
          >
            About <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-400">EMSI-Share</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto"
          >
            A modern and secure platform for sharing files within the EMSI community
          </motion.p>
        </motion.div>
        
        {/* Main info section */}
        <motion.div 
          ref={infoRef}
          initial="hidden"
          animate={infoInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="bg-white rounded-2xl shadow-xl p-10 mb-16 border border-gray-100 overflow-hidden relative"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-green-100 to-green-50 rounded-bl-[100px] -z-0"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-emerald-50 to-transparent rounded-tr-[100px] -z-0"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col lg:flex-row gap-12 items-center">
              <motion.div 
                variants={itemVariants}
                className="lg:w-1/3"
              >
                <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-8 rounded-2xl flex items-center justify-center relative group">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.05, 1],
                      rotate: [0, 5, 0, -5, 0],
                    }}
                    transition={{ 
                      duration: 10,
                      repeat: Infinity,
                      repeatType: "reverse"
                    }}
                    className="absolute inset-0 bg-gradient-to-br from-green-200/20 to-emerald-300/20 rounded-2xl blur-xl transform group-hover:scale-105 transition-transform duration-700"
                  ></motion.div>
                  
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32 text-green-600 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
              </motion.div>
              
              <motion.div 
                variants={itemVariants} 
                className="lg:w-2/3"
              >
                <h2 className="text-3xl font-bold text-gray-800 mb-6">What is EMSI-Share?</h2>
                <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                  EMSI-Share is a simple and secure file sharing platform built specifically for EMSI students and staff. 
                  It allows you to easily upload, store, and share files with your colleagues in a safe and organized environment.
                </p>
                <p className="text-lg text-gray-700 leading-relaxed">
                  Built using modern web technologies including Next.js and Supabase, EMSI-Share provides 
                  a fast, reliable, and user-friendly experience for all your file sharing needs.
                </p>
                
                <motion.div 
                  variants={itemVariants}
                  className="mt-8 flex flex-wrap gap-4"
                >
                  {["Next.js", "React", "Tailwind CSS", "TypeScript", "Supabase"].map((tech, index) => (
                    <span 
                      key={index}
                      className="px-4 py-2 bg-gray-100 text-gray-800 rounded-full text-sm font-medium hover:bg-green-100 hover:text-green-800 transition-colors cursor-default"
                    >
                      {tech}
                    </span>
                  ))}
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
        
        {/* Features section */}
        <motion.div 
          ref={featuresRef}
          initial="hidden"
          animate={featuresInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="bg-white rounded-2xl shadow-xl p-10 mb-16 border border-gray-100 relative overflow-hidden"
        >
          {/* Decorative elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-green-200/30 to-emerald-300/30 rounded-full blur-xl"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-br from-green-200/30 to-emerald-300/30 rounded-full blur-xl"></div>
          
          <motion.h2 
            variants={itemVariants} 
            className="text-3xl font-bold text-gray-800 mb-10 text-center"
          >
            <span className="relative">
              Our Features
              <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-400 transform translate-y-2"></span>
            </span>
          </motion.h2>
          
          <motion.div 
            variants={containerVariants}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm transition-all duration-300 hover:border-green-200"
              >
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-5">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
        
        {/* Call to Action */}
        <motion.div 
          ref={ctaRef}
          initial="hidden"
          animate={ctaInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="rounded-2xl overflow-hidden shadow-xl"
        >
          <div className="bg-gradient-to-r from-green-500 to-emerald-400 py-16 px-10 relative overflow-hidden">
            {/* Animated circles */}
            <motion.div 
              animate={{
                y: [0, -10, 0],
                x: [0, 10, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full transform translate-x-1/3 -translate-y-1/3"
            ></motion.div>
            
            <motion.div 
              animate={{
                y: [0, 10, 0],
                x: [0, -10, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              className="absolute left-0 bottom-0 w-64 h-64 bg-white/10 rounded-full transform -translate-x-1/3 translate-y-1/3"
            ></motion.div>
            
            <div className="text-center relative z-10">
              <motion.h2 
                variants={itemVariants}
                className="text-3xl md:text-4xl font-bold text-white mb-6"
              >
                Ready to get started?
              </motion.h2>
              
              <motion.p 
                variants={itemVariants}
                className="text-white/90 text-lg mb-10 max-w-2xl mx-auto"
              >
                Join the EMSI-Share community today and experience a better way to share files.
                It's completely free, and always will be.
              </motion.p>
              
              <motion.div variants={itemVariants}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-block"
                >
                  <Link 
                    href="/auth/register" 
                    className="inline-flex items-center px-8 py-4 bg-white text-green-600 rounded-xl hover:bg-green-50 transition-colors font-medium shadow-lg hover:shadow-xl group"
                  >
                    <span>Create an Account</span>
                    <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
} 