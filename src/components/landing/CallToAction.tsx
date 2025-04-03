"use client";

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const CallToAction = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  // Parallax scrolling effect
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.95, 1]);

  // Floating animation variants
  const floatingAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };
  
  // Features with icons for the CTA
  const features = [
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      text: "Full-Stack Development"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      text: "Secure & Reliable Solutions"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      text: "Fast & On-time Delivery"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      text: "Collaborative Approach"
    }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  // Cards for the collaboration section
  const collaborationCards = [
    {
      title: "Hire Me for Projects",
      description: "Looking for a skilled developer? I can build custom solutions for your business needs",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      )
    },
    {
      title: "Consulting Services",
      description: "Need expert advice on your tech stack or architecture? Let's discuss your options",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      )
    },
    {
      title: "Long-term Collaboration",
      description: "Interested in ongoing development support? I'm available for regular partnerships",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="cta"
      className="py-16 md:py-24 relative overflow-hidden"
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>
      
      {/* Animated blobs with parallax */}
      <motion.div style={{ y: y1, opacity, scale }} className="absolute inset-0 z-0">
        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, -30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          className="absolute right-0 top-0 w-[600px] h-[600px] bg-green-300/30 rounded-full opacity-20 transform translate-x-1/3 -translate-y-1/3 blur-3xl"
        />
        
        <motion.div
          animate={{
            x: [0, -30, 0],
            y: [0, 30, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          className="absolute left-0 bottom-0 w-[600px] h-[600px] bg-emerald-400/30 rounded-full opacity-20 transform -translate-x-1/3 translate-y-1/3 blur-3xl"
        />
      </motion.div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={containerVariants}
          className="flex flex-col gap-16 items-center"
        >
          {/* Main Call-to-Action Section */}
          <div className="w-full max-w-5xl mx-auto text-center">
            <motion.div 
              variants={itemVariants}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-sm font-medium mb-6"
            >
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
              Looking for a Skilled Developer?
            </motion.div>
            
            <motion.div 
              variants={itemVariants}
              className="flex justify-center mb-6"
            >
              <div className="w-16 h-16 relative">
                <Image 
                  src="/Emsi-share.png" 
                  alt="EMSI-Share Logo" 
                  fill
                  className="object-contain"
                />
              </div>
            </motion.div>
            
            <motion.h2 
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight"
            >
              Let Me <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-400">Build Your Vision</span> Into Reality
            </motion.h2>
            
            <motion.p 
              variants={itemVariants}
              className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto"
            >
              As the developer behind EMSI-Share, I bring creativity, technical expertise, and problem-solving skills to every project.
              Let's work together to bring your ideas to life.
            </motion.p>
          </div>
          
          {/* Interactive card with services highlight */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className="w-full max-w-4xl mx-auto"
          >
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-green-100 relative">
              {/* Glowing accent */}
              <div className="absolute -left-20 -top-20 w-40 h-40 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-full blur-3xl"></div>
              <div className="absolute -right-20 -bottom-20 w-40 h-40 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-full blur-3xl"></div>
              
              {/* Available badge */}
              <div className="absolute top-6 right-6 z-10">
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, 0, -5, 0]
                  }}
                  transition={{ 
                    duration: 5,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg"
                >
                  AVAILABLE FOR HIRE
                </motion.div>
              </div>
              
              <div className="p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-12">
                  {/* Left side - Services */}
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">My Professional Services</h3>
                    
                    <ul className="space-y-5">
              {features.map((feature, index) => (
                <motion.li 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                          transition={{ duration: 0.4, delay: 0.3 + index * 0.15 }}
                  className="flex items-center text-gray-700"
                          whileHover={{ x: 5 }}
                >
                          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-4">
                    {feature.icon}
                  </span>
                          <span className="text-lg">{feature.text}</span>
                </motion.li>
              ))}
                    </ul>
            
                    <div className="mt-10">
            <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.98 }}
            >
              <Link
                href="/auth"
                          className="group inline-flex items-center justify-center bg-gradient-to-r from-green-600 to-emerald-500 text-white font-medium py-4 px-8 rounded-xl transition-all duration-300 shadow-xl hover:shadow-green-200/50 w-full relative overflow-hidden"
              >
                          <span className="relative z-10 text-lg flex items-center">
                            Get Started Now
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                
                          {/* Animated hover effect */}
                <span className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                <span className="absolute inset-0 -z-10 bg-gradient-to-r from-green-400 to-emerald-300 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300"></span>
              </Link>
                      </motion.div>
                      
                      <p className="text-center text-sm text-gray-500 mt-4">No account, credit card, or personal info required</p>
          </div>
                  </div>
                  
                  {/* Right side - Tech visualization */}
                  <div className="flex flex-col justify-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                      className="relative"
                    >
                      {/* File sharing visualization */}
                      <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                        
                        {/* Animated file sharing visualization */}
                        <div className="relative z-10 h-52 flex items-center justify-center">
                          {/* Central node */}
                          <motion.div
                            animate={{ 
                              scale: [1, 1.05, 1],
                              boxShadow: [
                                "0px 0px 0px 0px rgba(0,200,83,0.3)",
                                "0px 0px 15px 5px rgba(0,200,83,0.5)",
                                "0px 0px 0px 0px rgba(0,200,83,0.3)"
                              ]
                            }}
                            transition={{ 
                              duration: 3,
                              repeat: Infinity,
                              repeatType: "reverse"
                            }}
                            className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white z-10"
                          >
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16l2.879-2.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
              </motion.div>
              
                          {/* Connection lines and nodes */}
                          {[45, 90, 135, 180, 225, 270, 315, 360].map((angle, i) => (
              <motion.div 
                              key={i}
                              initial={{ opacity: 0 }}
                              animate={inView ? { opacity: 1 } : { opacity: 0 }}
                              transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
                              className="absolute top-1/2 left-1/2"
                              style={{ zIndex: 5 - i }}
                            >
                              {/* Connection line */}
                              <motion.div
                                animate={{ 
                                  opacity: [0.3, 0.7, 0.3],
                                  scale: [1, 1.05, 1]
                                }}
                                transition={{ 
                                  duration: 2,
                                  delay: i * 0.2,
                                  repeat: Infinity
                                }}
                                className="absolute top-0 left-0 h-[1px] bg-gradient-to-r from-green-500/80 to-green-500/0"
                                style={{ 
                                  width: '80px',
                                  transformOrigin: '0 0',
                                  transform: `rotate(${angle}deg)` 
                                }}
                              />
                              
                              {/* Node */}
                              <motion.div
                                animate={{ 
                                  scale: [1, 1.2, 1],
                                  backgroundColor: [
                                    'rgba(52, 211, 153, 0.8)',
                                    'rgba(52, 211, 153, 1)',
                                    'rgba(52, 211, 153, 0.8)'
                                  ]
                                }}
                                transition={{ 
                                  duration: 3,
                                  delay: i * 0.3,
                                  repeat: Infinity
                                }}
                                className="h-4 w-4 rounded-full bg-emerald-400 border border-emerald-500"
                                style={{ 
                                  transform: `translate(80px, 0) rotate(${angle}deg)` 
                                }}
                              />
                            </motion.div>
                          ))}
                        </div>
                        
                        <div className="text-center mt-6">
                          <h4 className="text-gray-900 font-semibold">Seamless File Sharing</h4>
                          <p className="text-gray-600 text-sm mt-1">Perfect for teams, projects, and personal use</p>
                  </div>
                </div>
              </motion.div>
                  </div>
                </div>
              </div>
            </div>
        </motion.div>
        
          {/* Collaboration section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.8 }}
            className="w-full max-w-5xl mx-auto mt-16"
          >
            <div className="text-center mb-12">
              <h3 className="text-2xl md:text-3xl font-bold text-gray-900">Ready to Start Your Project?</h3>
              <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
                EMSI-Share is just one example of what I can create. Whether you need a web app, mobile solution, or complex system,
                I'm ready to help you achieve your goals.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {collaborationCards.map((card, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, delay: 1 + index * 0.2 }}
                  whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
                  className="bg-white rounded-xl p-6 shadow-md border border-gray-100 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5">
                    {card.icon}
            </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{card.title}</h4>
                  <p className="text-gray-600">{card.description}</p>
                </motion.div>
              ))}
            </div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5, delay: 1.6 }}
              className="text-center mt-10"
            >
              <Link
                href="mailto:your-email@example.com"
                className="inline-flex items-center text-green-600 font-medium hover:text-green-700 transition-colors"
              >
                <span>Contact me to discuss your project</span>
                <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default CallToAction; 