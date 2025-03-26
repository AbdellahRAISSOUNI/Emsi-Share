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
  
  const translateY = useTransform(scrollYProgress, [0, 1], [0, -50]);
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
      url: 'https://instagram.com',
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
        background: `linear-gradient(to bottom, ${customBgLight}, ${customBgMedium})` 
      }}
    >
      {/* Background elements */}
      <motion.div style={{ y: translateY, opacity }} className="absolute top-20 left-0 w-[40rem] h-[40rem] bg-green-100 rounded-full opacity-60 blur-[100px] -z-10"></motion.div>
      <motion.div style={{ y: translateY, opacity }} className="absolute bottom-40 right-0 w-[40rem] h-[40rem] bg-emerald-100 rounded-full opacity-60 blur-[100px] -z-10"></motion.div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-dots-pattern opacity-5 -z-5"></div>
      
      {/* Enhanced background elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.07] -z-5"></div>
      
      {/* Enhanced green background lights and gradients - MORE VISIBLE NOW */}
      <motion.div 
        className="absolute -top-20 -left-20 w-[50rem] h-[50rem] rounded-full opacity-70 blur-[100px] -z-10 animate-pulse-slow"
        style={{ 
          background: `radial-gradient(circle, ${customGreen}90 0%, ${customGreen}50 60%, transparent 100%)`,
          y: translateY
        }}
      ></motion.div>
      
      <motion.div 
        className="absolute -bottom-20 -right-20 w-[45rem] h-[45rem] rounded-full opacity-60 blur-[120px] -z-10 animate-pulse-slow-reverse"
        style={{ 
          background: `radial-gradient(circle, ${customGreen}80 0%, ${customGreen}40 70%, transparent 100%)`,
          y: translateY
        }}
      ></motion.div>
      
      <div className="absolute top-1/4 right-1/4 w-[35rem] h-[35rem] rounded-full opacity-70 blur-[80px] -z-10 animate-float-slow"
           style={{ background: `radial-gradient(circle, ${customGreen}90 0%, ${customGreen}60 70%, transparent 100%)` }}>
      </div>
      
      <div className="absolute bottom-1/3 left-1/4 w-[30rem] h-[30rem] rounded-full opacity-65 blur-[90px] -z-10 animate-float-slow-reverse"
           style={{ background: `radial-gradient(circle, ${customGreen}80 0%, ${customGreen}45 70%, transparent 100%)` }}>
      </div>
      
      {/* Additional green light effects - MORE INTENSE */}
      <div className="absolute top-1/2 right-0 w-[40rem] h-[40rem] rounded-full opacity-60 blur-[100px] -z-10 animate-pulse-slow-medium"
           style={{ background: `radial-gradient(circle, ${customGreen}95 0%, ${customGreen}60 60%, transparent 100%)` }}>
      </div>
      
      <div className="absolute bottom-0 left-1/3 w-[38rem] h-[38rem] rounded-full opacity-70 blur-[110px] -z-10 animate-float-slow-medium"
           style={{ background: `radial-gradient(circle, ${customGreen}85 0%, ${customGreen}50 70%, transparent 100%)` }}>
      </div>
      
      {/* Moving light streaks - BRIGHTER */}
      <div className="absolute inset-0 overflow-hidden opacity-80 -z-5">
        <div className="light-streak light-streak-1" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}, transparent)`, height: "5px", filter: "blur(8px)" }}></div>
        <div className="light-streak light-streak-2" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}, transparent)`, height: "5px", filter: "blur(8px)" }}></div>
        <div className="light-streak light-streak-3" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}, transparent)`, height: "5px", filter: "blur(8px)" }}></div>
      </div>
      
      {/* Extra pulsing orbs */}
      <div className="absolute top-1/3 left-1/3 w-24 h-24 rounded-full opacity-80 blur-md -z-10 animate-pulse-slow"
           style={{ background: customGreen }}>
      </div>
      
      <div className="absolute bottom-1/4 right-1/4 w-16 h-16 rounded-full opacity-80 blur-md -z-10 animate-pulse-slow-reverse"
           style={{ background: customGreen }}>
      </div>
      
      {/* Animated grid lines */}
      <div className="absolute inset-0 overflow-hidden opacity-8 -z-5">
        <div className="absolute inset-0 bg-grid-lines"></div>
      </div>
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <motion.div 
            ref={ref}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={0}
            variants={fadeInUpVariants}
            className="mb-6"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              <span className="inline-block px-6 py-2 rounded-lg" style={{ backgroundColor: `${customGreen}10` }}>
                About The Developer
              </span>
            </h2>
            <div className="h-1 w-24 mx-auto rounded-full mt-2" style={{ backgroundColor: customGreen }}></div>
          </motion.div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image Side */}
          <motion.div 
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={1}
            variants={fadeInUpVariants}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              {/* Profile Photo Container */}
              <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl border-2 border-white">
                {/* Replace with your actual photo - for now using placeholder */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-200 to-emerald-300 flex items-center justify-center"
                     style={{ background: `linear-gradient(135deg, ${customGreen}30 0%, ${customGreen}50 100%)` }}>
                  <span className="text-white text-7xl font-semibold font-serif tracking-tight">AR</span>
                  
                  <Image 
                    src="/creator.jpeg"  
                    alt="Abdellah Raissouni" 
                    fill 
                    className="object-cover"
                  />
                 
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -bottom-4 -right-4 w-full h-full rounded-2xl bg-gradient-to-r -z-10 opacity-20" 
                   style={{ background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)` }}></div>
              <div className="absolute -top-4 -left-4 w-full h-full rounded-2xl bg-gradient-to-r -z-10 opacity-20"
                   style={{ background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)` }}></div>
              
              {/* Floating social links */}
              <div className="absolute -right-6 top-1/2 transform -translate-y-1/2 flex flex-col gap-3">
                {socialLinks.map((link, index) => (
                  <motion.a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 ${link.color} shadow-lg border border-gray-100 rounded-full flex items-center justify-center text-gray-600 transition-all duration-300 ${link.hoverColor} hover:text-white hover:scale-110 hover:shadow-xl`}
                    whileHover={{ y: -3, x: -3 }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, x: 20 }}
                    animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                    transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                    aria-label={link.name}
                    style={{ color: customGreen, borderColor: `${customGreen}30` }}
                  >
                    {link.icon}
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
          
          {/* Content Side */}
          <motion.div 
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={2}
            variants={fadeInUpVariants}
            className="text-left max-w-lg mx-auto lg:mx-0"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6 font-serif">
              Hi, I'm <span className="text-transparent bg-clip-text" 
                           style={{ backgroundImage: `linear-gradient(to right, ${customGreen}, #06802e)` }}>
                Abdellah Raissouni
              </span>
            </h2>
            
            <p className="text-lg text-gray-700 mb-8 leading-relaxed">
              The developer behind EMSI-Share. I specialize in creating elegant, secure applications 
              with a focus on user experience and performance. EMSI-Share is built with modern technologies
              to provide a seamless file sharing experience.
            </p>
            
            <div className="flex flex-wrap gap-4 mb-10">
              <span className="px-4 py-2 text-green-700 rounded-lg text-sm font-medium" 
                    style={{ backgroundColor: `${customGreen}10`, color: customGreen }}>
                Full-Stack Developer
              </span>
              <span className="px-4 py-2 text-green-700 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: `${customGreen}10`, color: customGreen }}>
                UI/UX Designer
              </span>
              <span className="px-4 py-2 text-green-700 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: `${customGreen}10`, color: customGreen }}>
                Security Specialist
              </span>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <motion.a
                href="mailto:abdellahraissouni@gmail.com"
                className="px-6 py-3 text-white font-medium rounded-xl shadow-lg transition-all duration-300 inline-flex items-center justify-center gap-2 relative overflow-hidden"
                style={{ 
                  background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                  boxShadow: `0 4px 14px 0 ${customGreen}40`
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="relative z-10">Get In Touch</span>
                <svg className="w-5 h-5 relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </motion.a>
              
              <motion.a
                href="https://abdellah-raissouni-nextjs-portfolio1.netlify.app/"
                className="px-6 py-3 border font-medium rounded-xl inline-flex items-center justify-center gap-2 transition-colors duration-300"
                style={{ 
                  borderColor: `${customGreen}30`,
                  color: customGreen
                }}
                whileHover={{ scale: 1.03, backgroundColor: `${customGreen}10` }}
                whileTap={{ scale: 0.98 }}
              >
                <span>View Portfolio</span>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </motion.a>
            </div>
          </motion.div>
        </div>
        
        {/* Add instructions for photo upload */}
        
      </div>
    </section>
  );
};

export default AboutMe; 