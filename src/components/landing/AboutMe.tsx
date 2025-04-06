"use client";

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

type SocialLink = {
  name: string;
  url: string;
  icon: React.ReactNode;
  color: string;
  hoverColor: string;
};

const AboutMe = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Parallax effect for background elements
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const translateY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const translateX = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const rotateValue = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  
  // Custom green color
  const customGreen = "#049434";
  // Background gradient colors
  const customBgLight = "#f0f9f1"; // Subtle green tint
  const customBgMedium = "#e8f5ea"; // Subtle green tint

  const fadeInUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.6,
        ease: [0.215, 0.61, 0.355, 1]
      }
    })
  };

  const socialLinks: SocialLink[] = [
    {
      name: 'LinkedIn',
      url: 'https://ma.linkedin.com/in/abdellah-raissouni-1419432a8',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 8C17.5913 8 19.1174 8.63214 20.2426 9.75736C21.3679 10.8826 22 12.4087 22 14V21H18V14C18 13.4696 17.7893 12.9609 17.4142 12.5858C17.0391 12.2107 16.5304 12 16 12C15.4696 12 14.9609 12.2107 14.5858 12.5858C14.2107 12.9609 14 13.4696 14 14V21H10V14C10 12.4087 10.6321 10.8826 11.7574 9.75736C12.8826 8.63214 14.4087 8 16 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M6 9H2V21H6V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M4 6C5.10457 6 6 5.10457 6 4C6 2.89543 5.10457 2 4 2C2.89543 2 2 2.89543 2 4C2 5.10457 2.89543 6 4 6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      color: 'bg-white',
      hoverColor: 'hover:bg-blue-600',
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/rsn.abdellah/',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 2H7C4.23858 2 2 4.23858 2 7V17C2 19.7614 4.23858 22 7 22H17C19.7614 22 22 19.7614 22 17V7C22 4.23858 19.7614 2 17 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 11.37C16.1234 12.2022 15.9813 13.0522 15.5938 13.799C15.2063 14.5458 14.5931 15.1514 13.8416 15.5297C13.0901 15.9079 12.2384 16.0396 11.4078 15.9059C10.5771 15.7723 9.80976 15.3801 9.21484 14.7852C8.61991 14.1902 8.22773 13.4229 8.09406 12.5922C7.9604 11.7615 8.09206 10.9099 8.47032 10.1584C8.84858 9.40685 9.45418 8.79374 10.201 8.40624C10.9478 8.01874 11.7978 7.87658 12.63 8C13.4789 8.12588 14.2648 8.52146 14.8717 9.12831C15.4785 9.73515 15.8741 10.5211 16 11.37Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M17.5 6.5H17.51" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      color: 'bg-white',
      hoverColor: 'hover:bg-pink-600',
    },
    {
      name: 'GitHub',
      url: 'https://github.com/AbdellahRAISSOUNI',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 22V18.13C16.0375 17.6532 15.9731 17.1738 15.811 16.7238C15.6489 16.2738 15.3929 15.8634 15.06 15.52C18.2 15.17 21.5 13.98 21.5 8.52C21.4997 7.12383 20.9627 5.7812 20 4.77C20.4559 3.54851 20.4236 2.19835 19.91 0.999999C19.91 0.999999 18.73 0.649999 16 2.48C13.708 1.85882 11.292 1.85882 9 2.48C6.27 0.649999 5.09 0.999999 5.09 0.999999C4.57638 2.19835 4.54414 3.54851 5 4.77C4.03013 5.7887 3.49252 7.14346 3.5 8.55C3.5 13.97 6.8 15.16 9.94 15.55C9.611 15.89 9.35726 16.2954 9.19531 16.7399C9.03335 17.1844 8.96681 17.6581 9 18.13V22M9 19C4.49 20.43 4.5 16.5 3 16L9 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      color: 'bg-white',
      hoverColor: 'hover:bg-gray-800',
    },
    {
      name: 'Twitter',
      url: 'https://twitter.com',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M22 4.01C21 4.5 20.02 4.69 19 5C17.879 3.735 16.217 3.665 14.62 4.263C13.023 4.861 11.977 6.323 12 8.01V9.01C8.755 9.083 5.865 7.605 4 5.01C4 5.01 -0.182 12.94 8 16.01C6.128 17.247 4.261 18.088 2 18.01C5.308 19.687 8.913 20.153 12.034 19.201C15.614 18.113 18.556 15.478 19.685 11.571C20.0218 10.2267 20.189 8.84939 20.182 7.47C20.18 7.22659 21.692 5.01 22 4.009V4.01Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      color: 'bg-white',
      hoverColor: 'hover:bg-blue-400',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about-me"
      className="py-20 md:py-32 relative overflow-hidden"
      style={{ 
        background: `linear-gradient(to bottom, ${customBgLight}, ${customBgMedium})`,
      }}
    >
      {/* Background Grid Pattern - More visible now */}
      <div className="absolute inset-0 z-0" style={{ 
        backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), 
                          linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)`,
        backgroundSize: '30px 30px'
      }}></div>
      
      {/* Animated particles - Stars-like effect */}
      <div className="stars absolute inset-0 z-0"></div>
      
      {/* Light orbs with moving effects */}
      <motion.div 
        style={{ y: translateY, x: translateX, rotate: rotateValue, opacity }}
        className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full"
      >
        <div className="absolute w-full h-full rounded-full animate-pulse-slow" 
             style={{ 
                background: `radial-gradient(circle at center, ${customGreen}40 0%, transparent 70%)`,
                filter: 'blur(80px)'
              }}></div>
      </motion.div>
      
      <motion.div 
        style={{ 
          y: translateY, 
          x: useTransform(scrollYProgress, [0, 1], [0, -50]), 
          rotate: useTransform(scrollYProgress, [0, 1], [0, -10])
        }}
        className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full"
      >
        <div className="absolute w-full h-full rounded-full animate-pulse-slow-reverse" 
             style={{ 
                background: `radial-gradient(circle at center, ${customGreen}30 0%, transparent 70%)`,
                filter: 'blur(100px)'
              }}></div>
      </motion.div>
      
      {/* Horizontal light beam - Animated */}
      <motion.div 
        className="absolute top-1/3 left-0 right-0 h-[150px] z-0"
        style={{ 
          opacity: 0.7,
          filter: 'blur(100px)',
          background: `linear-gradient(90deg, transparent 0%, ${customGreen}30 40%, ${customGreen}30 60%, transparent 100%)`,
          y: useTransform(scrollYProgress, [0, 1], [0, -40])
        }}
      ></motion.div>
      
      {/* Main content container with z-index to display above backgrounds */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Title with Animation */}
        <div className="text-center mb-16">
          <motion.div 
            ref={ref}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={0}
            variants={fadeInUpVariants}
            className="mb-6"
          >
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 relative">
                <Image 
                  src="/Emsi-share.png" 
                  alt="EMSI-Share Logo" 
                  fill
                  className="object-contain"
                />
              </div>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 relative inline-block">
              <span className="relative z-10 text-transparent bg-clip-text" 
                   style={{ backgroundImage: `linear-gradient(135deg, ${customGreen}, #06802e)` }}>
                About The Developer
              </span>
              <motion.span 
                className="absolute -bottom-2 left-0 w-full h-3 z-0 opacity-30"
                style={{ background: customGreen }}
                animate={{ width: ["0%", "100%", "90%"] }}
                transition={{ duration: 1.5, times: [0, 0.7, 1], ease: "easeInOut", delay: 0.5 }}
              ></motion.span>
            </h2>
            
            <motion.div 
              initial={{ width: 0 }}
              animate={inView ? { width: 120 } : { width: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="h-1 mx-auto rounded-full mt-4"
              style={{ backgroundColor: customGreen }}
            ></motion.div>
          </motion.div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image Side with Enhanced Animation and Effects */}
          <motion.div 
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={1}
            variants={fadeInUpVariants}
            className="relative flex justify-center lg:justify-end"
          >
            <motion.div 
              className="relative w-64 h-64 md:w-80 md:h-80"
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.3 }}
            >
              {/* Profile Photo Container with Interactive Hover Effects */}
              <motion.div 
                className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl border-2 border-white"
                whileHover={{ boxShadow: `0 20px 40px -20px ${customGreen}80` }}
              >
                {/* Background gradient with animated pulsing effect */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-br from-green-200 to-emerald-300 flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${customGreen}30 0%, ${customGreen}50 100%)` }}
                  animate={{ 
                    background: [
                      `linear-gradient(135deg, ${customGreen}30 0%, ${customGreen}50 100%)`,
                      `linear-gradient(180deg, ${customGreen}40 0%, ${customGreen}60 100%)`,
                      `linear-gradient(225deg, ${customGreen}30 0%, ${customGreen}50 100%)`
                    ]
                  }}
                  transition={{ duration: 8, repeat: Infinity, repeatType: "reverse" }}
                >
                  <Image 
                    src="/creator.jpeg"  
                    alt="Abdellah Raissouni" 
                    fill 
                    className="object-cover"
                  />
                </motion.div>
              </motion.div>
              
              {/* Interactive decorative elements with motion */}
              <motion.div 
                className="absolute -bottom-4 -right-4 w-full h-full rounded-2xl -z-10 opacity-20" 
                style={{ background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)` }}
                animate={{ 
                  rotate: [0, 2, 0],
                  scale: [1, 1.02, 1]
                }}
                transition={{ duration: 5, repeat: Infinity, repeatType: "reverse" }}
              ></motion.div>
              
              <motion.div 
                className="absolute -top-4 -left-4 w-full h-full rounded-2xl -z-10 opacity-20"
                style={{ background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)` }}
                animate={{ 
                  rotate: [0, -2, 0],
                  scale: [1, 1.02, 1]
                }}
                transition={{ duration: 5, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
              ></motion.div>
              
              {/* Simplified Modern Social Links with Enhanced Hover Effects */}
              <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 flex items-center gap-5 z-20">
                {socialLinks.map((link, index) => (
                  <motion.a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-lg relative overflow-hidden"
                    style={{ 
                      color: customGreen,
                      borderBottom: `3px solid ${customGreen}`
                    }}
                    whileHover={{ 
                      y: -8,
                      rotate: [-2, 2, 0],
                      boxShadow: `0 15px 30px -10px rgba(0,0,0,0.2)`,
                      scale: 1.05
                    }}
                    whileTap={{ y: 0, scale: 0.95, rotate: 0 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      duration: 0.3, 
                      delay: 0.2 + index * 0.05,
                      y: { 
                        type: "spring", 
                        stiffness: 400,
                        damping: 10
                      },
                      rotate: {
                        duration: 0.3
                      }
                    }}
                  >
                    {/* Icon with enhanced effects */}
                    <motion.div 
                      className="text-lg relative z-20"
                      whileHover={{ 
                        scale: 1.2,
                        rotate: [0, -5, 5, 0],
                        color: "#ffffff"
                      }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 400,
                        rotate: {
                          duration: 0.5
                        }
                      }}
                    >
                      {link.icon}
                    </motion.div>
                    
                    {/* Enhanced background fill on hover with glow effect */}
                    <motion.div 
                      className="absolute inset-0 z-10"
                      initial={{ opacity: 0, scale: 0.6 }}
                      whileHover={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      style={{ 
                        background: link.name === 'LinkedIn' ? 'linear-gradient(135deg, #0077B5, #0E6795)' :
                                  link.name === 'Instagram' ? 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' :
                                  link.name === 'GitHub' ? 'linear-gradient(135deg, #333333, #24292e)' :
                                  'linear-gradient(135deg, #1DA1F2, #0E81C9)'
                      }}
                    />
                    
                    {/* Glow effect on hover */}
                    <motion.div
                      className="absolute -inset-1 rounded-xl opacity-0 blur-md z-5"
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 0.5 }}
                      transition={{ duration: 0.3 }}
                      style={{ 
                        background: link.name === 'LinkedIn' ? '#0077B5' :
                                  link.name === 'Instagram' ? '#E1306C' :
                                  link.name === 'GitHub' ? '#333333' :
                                  '#1DA1F2'
                      }}
                    />
                    
                    {/* Animated corner accent */}
                    <motion.div
                      className="absolute top-0 right-0 w-5 h-5 rounded-bl-lg z-5"
                      initial={{ scale: 0, opacity: 0 }}
                      whileHover={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2, delay: 0.1 }}
                      style={{ 
                        background: link.name === 'LinkedIn' ? '#0077B5' :
                                  link.name === 'Instagram' ? '#E1306C' :
                                  link.name === 'GitHub' ? '#333333' :
                                  '#1DA1F2'
                      }}
                    />
                    
                    {/* Text that slides in on hover with improved animation */}
                    <motion.span 
                      className="absolute bottom-0 left-0 right-0 text-[10px] text-center font-medium text-white py-[3px] pointer-events-none bg-black/30 backdrop-blur-sm"
                      initial={{ y: 30, opacity: 0 }}
                      whileHover={{ y: 0, opacity: 1 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 500,
                        damping: 20
                      }}
                    >
                      {link.name}
                    </motion.span>
                    
                    {/* Particles that appear on hover */}
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                    >
                      {Array.from({ length: 3 }).map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1 h-1 rounded-full bg-white"
                          initial={{ 
                            x: 0, 
                            y: 0, 
                            opacity: 0,
                            scale: 0
                          }}
                          whileHover={{ 
                            x: [0, (i-1)*10, (i-1)*15],
                            y: [0, -10, -20],
                            opacity: [0, 1, 0],
                            scale: [0, 1, 0]
                          }}
                          transition={{ 
                            duration: 1,
                            repeat: Infinity,
                            delay: i * 0.2
                          }}
                          style={{
                            top: "50%",
                            left: "50%",
                          }}
                        />
                      ))}
                    </motion.div>
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>
          
          {/* Content Side with Enhanced Animations */}
          <motion.div 
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={2}
            variants={fadeInUpVariants}
            className="text-left max-w-lg mx-auto lg:mx-0"
          >
            <motion.h2 
              className="text-3xl sm:text-4xl font-bold mb-6 font-serif"
              whileInView={{ 
                textShadow: [
                  "0 0 0px rgba(4, 148, 52, 0)",
                  "0 0 10px rgba(4, 148, 52, 0.3)",
                  "0 0 0px rgba(4, 148, 52, 0)"
                ] 
              }}
              transition={{ duration: 2.5, repeat: Infinity, repeatType: "loop" }}
            >
              Hi, I'm <span className="text-transparent bg-clip-text relative" 
                        style={{ backgroundImage: `linear-gradient(to right, ${customGreen}, #06802e)` }}>
                Abdellah Raissouni
                <motion.span 
                  className="absolute bottom-0 left-0 w-full h-[2px]"
                  style={{ background: customGreen }}
                  initial={{ width: 0, left: 0 }}
                  whileInView={{ width: "100%" }}
                  transition={{ duration: 0.8, delay: 1 }}
                ></motion.span>
              </span>
            </motion.h2>
            
            <motion.p 
              className="text-lg text-gray-700 mb-8 leading-relaxed"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              The developer behind EMSI-Share. I specialize in creating elegant, secure applications 
              with a focus on user experience and performance. EMSI-Share is built with modern technologies
              to provide a seamless file sharing experience.
            </motion.p>
            
            <motion.div 
              className="flex flex-wrap gap-4 mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {/* Skill badges with hover effects */}
              {["Full-Stack Developer", "UI/UX Designer", "Security Specialist"].map((skill, index) => (
                <motion.span 
                  key={index}
                  className="px-4 py-2 rounded-lg text-sm font-medium relative overflow-hidden group cursor-default" 
                  style={{ 
                    backgroundColor: `${customGreen}10`, 
                    color: customGreen,
                    borderLeft: `3px solid ${customGreen}`
                  }}
                  whileHover={{ 
                    backgroundColor: `${customGreen}20`, 
                    x: 3,
                    transition: { duration: 0.2 }
                  }}
                >
                  {skill}
                  {/* Progress bar animation */}
                  <motion.div 
                    className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full"
                    style={{ background: customGreen }}
                    transition={{ duration: 0.3 }}
                  ></motion.div>
                </motion.span>
              ))}
            </motion.div>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <motion.a
                href="mailto:abdellahraissouni@gmail.com"
                className="px-6 py-3 text-white font-medium rounded-xl shadow-lg transition-all duration-300 inline-flex items-center justify-center gap-2 relative overflow-hidden group"
                style={{ 
                  background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                  boxShadow: `0 4px 14px 0 ${customGreen}40`
                }}
                whileHover={{ scale: 1.03, boxShadow: `0 6px 20px 0 ${customGreen}60` }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="relative z-10">Get In Touch</span>
                <svg className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:rotate-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                
                {/* Button light flash animation */}
                <motion.div 
                  className="absolute top-0 -left-[100%] w-[120%] h-full bg-white opacity-20 -z-10 skew-x-[30deg]"
                  animate={{ left: ['100%', '-100%'] }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    repeatType: "loop",
                    ease: "easeInOut",
                    repeatDelay: 1
                  }}
                ></motion.div>
              </motion.a>
              
              <motion.a
                href="https://abdellah-raissouni-nextjs-portfolio1.netlify.app/"
                className="px-6 py-3 border font-medium rounded-xl inline-flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden group"
                style={{ 
                  borderColor: `${customGreen}30`,
                  color: customGreen
                }}
                whileHover={{ 
                  scale: 1.03, 
                  backgroundColor: `${customGreen}10`,
                  boxShadow: `0 4px 14px 0 ${customGreen}20`
                }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="relative z-10">View Portfolio</span>
                <motion.svg 
                  className="w-5 h-5 relative z-10"
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop" }}
                  viewBox="0 0 24 24" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </motion.svg>
                
                {/* Border animation */}
                <motion.div 
                  className="absolute bottom-0 left-0 w-0 h-[2px] group-hover:w-full"
                  style={{ background: customGreen }}
                  transition={{ duration: 0.3 }}
                ></motion.div>
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* CSS for particle animation */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-shimmer {
          animation: shimmer 5s ease-in-out infinite;
        }
        
        .animate-float-slow {
          animation: float 15s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse 10s ease-in-out infinite;
        }
        
        .animate-pulse-slow-reverse {
          animation: pulse 8s ease-in-out infinite reverse;
        }
        
        .stars {
          background-image: radial-gradient(${customGreen}40 1px, transparent 1px);
          background-size: 50px 50px;
          animation: twinkle 8s ease-in-out infinite;
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </section>
  );
};

export default AboutMe; 