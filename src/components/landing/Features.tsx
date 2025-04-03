"use client";

import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Image from 'next/image';

// Actual platform features with detailed descriptions
type FeatureItem = {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  gradient: string;
  benefits: string[];
  category: 'collaboration' | 'security' | 'efficiency' | 'organization';
};

// Platform real features with detailed information
const features: FeatureItem[] = [
  {
    id: "secure-sharing",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'End-to-End Encryption',
    description: 'All files are encrypted from upload to download, ensuring your academic resources remain private and secure.',
    color: '#1a5fb4',
    gradient: 'linear-gradient(135deg, #1a5fb4, #3584e4)',
    benefits: [
      '256-bit AES encryption standard',
      'Encrypted in transit and at rest',
      'Zero-knowledge architecture'
    ],
    category: 'security'
  },
  {
    id: "academic-modules",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 19.5V4.5C4 4.22386 4.22386 4 4.5 4H19.5C19.7761 4 20 4.22386 20 4.5V19.5C20 19.7761 19.7761 20 19.5 20H4.5C4.22386 20 4 19.7761 4 19.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 8H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 16H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Module-Based Organization',
    description: 'Content is organized by academic modules and semesters for intuitive navigation and resource discovery.',
    color: '#e9520e',
    gradient: 'linear-gradient(135deg, #e9520e, #ff7800)',
    benefits: [
      'Structured academic content hierarchy',
      'Easy filtering by semester or year',
      'Quick access to relevant materials'
    ],
    category: 'organization'
  },
  {
    id: "collaboration",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M23 21V19C22.9986 17.1771 21.7681 15.5857 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M16 3.13C17.7699 3.58317 19.0016 5.17799 19 7.00199C19.0016 8.82599 17.7699 10.4208 16 10.874" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Student Collaboration',
    description: 'Connect with classmates, follow content creators, and build your academic network within EMSI.',
    color: '#26a269',
    gradient: 'linear-gradient(135deg, #26a269, #33d17a)',
    benefits: [
      'Student profiles and networking',
      'Follow top contributors',
      'Share resources with specific peers'
    ],
    category: 'collaboration'
  },
  {
    id: "fast-search",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 17C13.866 17 17 13.866 17 10C17 6.13401 13.866 3 10 3C6.13401 3 3 6.13401 3 10C3 13.866 6.13401 17 10 17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M15 15L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Advanced Search',
    description: 'Find exactly what you need with powerful filters by module, semester, file type, and more.',
    color: '#c64600',
    gradient: 'linear-gradient(135deg, #c64600, #ff7800)',
    benefits: [
      'Full-text search across documents',
      'Filter by multiple parameters',
      'Quick access to recent searches'
    ],
    category: 'efficiency'
  },
  {
    id: "mobile-access",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 2H9C7.89543 2 7 2.89543 7 4V20C7 21.1046 7.89543 22 9 22H15C16.1046 22 17 21.1046 17 20V4C17 2.89543 16.1046 2 15 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 18H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Mobile-First Design',
    description: 'Access your academic resources on any device with our responsive, mobile-optimized interface.',
    color: '#1c71d8',
    gradient: 'linear-gradient(135deg, #1c71d8, #62a0ea)',
    benefits: [
      'Fully responsive experience',
      'Offline viewing capabilities',
      'Low data usage mode for mobile'
    ],
    category: 'efficiency'
  },
  {
    id: "admin-dashboard",
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 3H3V10H10V3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M21 3H14V10H21V3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M21 14H14V21H21V14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10 14H3V21H10V14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Academic Dashboard',
    description: 'A comprehensive overview of your modules, saved resources, and latest academic content.',
    color: '#9141ac',
    gradient: 'linear-gradient(135deg, #9141ac, #dc8add)',
    benefits: [
      'Personalized content recommendations',
      'Visual analytics on resource usage',
      'Quick-access module shortcuts'
    ],
    category: 'efficiency'
  },
];

const Features = () => {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track mouse position for interactive effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  // Intersection observer for main section with adjusted settings
  const [sectionRef, sectionInView] = useInView({
    triggerOnce: true,
    threshold: 0.05,
    rootMargin: "0px 0px 200px 0px"
  });

  // Parallax scrolling effect with adjusted settings
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  
  const y1 = useTransform(scrollYProgress, [0, 0.8], [0, -150]);
  const y2 = useTransform(scrollYProgress, [0, 0.85], [0, -75]);
  const y3 = useTransform(scrollYProgress, [0, 0.9], [0, -40]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.7, 0.9], [0, 1, 1, 0.8]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 0.9], [0.95, 1, 1.05]);
  
  // Custom green color to match site theme
  const customGreen = "#049434";
  
  // Filter features based on selected category
  const filteredFeatures = filter === 'all' 
    ? features 
    : features.filter(feature => feature.category === filter);
  
  // Staggered animation for feature cards
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        when: "beforeChildren"
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: "spring",
        stiffness: 300,
        damping: 24
      }
    }
  };

  // Calculate categories for filter tabs
  const categories = ['all', ...Array.from(new Set(features.map(f => f.category)))];

  return (
    <section 
      ref={containerRef}
      id="features"
      className="w-full py-24 lg:py-36 relative overflow-hidden bg-gradient-to-b from-gray-50 to-white"
    >
      {/* Animated background grid with modern blur */}
      <div className="absolute inset-0 backdrop-blur-[100px]" style={{ 
        backgroundImage: `linear-gradient(to right, rgba(4, 148, 52, 0.03) 1px, transparent 1px), 
                         linear-gradient(to bottom, rgba(4, 148, 52, 0.03) 1px, transparent 1px)`,
        backgroundSize: '32px 32px'
      }}></div>
      
      {/* Modern floating gradient orbs with blur effect - persisted using fixed opacity */}
      <motion.div 
        style={{ y: y1 }}
        className="absolute top-0 -right-64 w-[600px] h-[600px] rounded-full"
      >
        <div className="absolute w-full h-full rounded-full opacity-40" 
             style={{ 
               background: `radial-gradient(circle at center, ${customGreen}90 0%, transparent 70%)`,
               filter: 'blur(120px)'
             }}></div>
      </motion.div>
      
      <motion.div 
        style={{ y: y2 }}
        className="absolute -bottom-64 -left-64 w-[500px] h-[500px] rounded-full"
      >
        <div className="absolute w-full h-full rounded-full opacity-30" 
             style={{ 
               background: `radial-gradient(circle at center, #2562aa80 0%, transparent 70%)`,
               filter: 'blur(100px)'
             }}></div>
      </motion.div>
      
      <motion.div 
        style={{ y: y3 }}
        className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full"
      >
        <div className="absolute w-full h-full rounded-full opacity-20" 
             style={{ 
               background: `radial-gradient(circle at center, #e9520e50 0%, transparent 70%)`,
               filter: 'blur(80px)'
             }}></div>
      </motion.div>
      
      {/* Main content container */}
      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          ref={sectionRef}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-20"
        >
          {/* Logo */}
          <motion.div 
            className="flex justify-center mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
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

          {/* Modern heading with gradient text */}
          <motion.h2 
            className="text-4xl md:text-6xl font-bold mb-6 relative inline-block"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="relative z-10 text-transparent bg-clip-text" 
                 style={{ backgroundImage: `linear-gradient(135deg, ${customGreen}, #06802e, #33d17a)` }}>
              Why Choose EMSI-Share
            </span>
          </motion.h2>
          
          <motion.p 
            className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            A purpose-built platform for EMSI students to share and discover academic resources
            with advanced organization, security, and collaboration features.
          </motion.p>
          
          {/* Modern category filter tabs with backdrop blur */}
          <motion.div 
            className="flex flex-wrap justify-center gap-3 mt-12 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {categories.map((category) => (
              <motion.button
                key={category}
                onClick={() => setFilter(category)}
                className={`relative px-6 py-3 rounded-full font-medium text-sm transition-all duration-300 overflow-hidden ${
                  filter === category 
                    ? 'text-white' 
                    : 'bg-white/30 hover:bg-white/50 text-gray-700 backdrop-blur-md hover:shadow-lg'
                }`}
                style={{ 
                  backgroundColor: filter === category ? 'transparent' : '',
                  boxShadow: filter === category ? `0 8px 20px -6px ${customGreen}80` : ''
                }}
                whileHover={{ y: -4, scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                {/* Selected tab gradient background with blur effect */}
                {filter === category && (
                  <motion.div 
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{ 
                      background: `linear-gradient(135deg, ${customGreen}, #06802e)`,
                      boxShadow: `0 8px 32px -4px ${customGreen}50`
                    }}
                    layoutId="activeTab"
                    transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                {/* Tab text with capitalized first letter */}
                <span className="relative z-10">
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </span>
              </motion.button>
            ))}
          </motion.div>
        </motion.div>
        
        {/* Interactive features grid with glass morphism - changed to always be visible once loaded */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10"
        >
          {filteredFeatures.map((feature) => (
            <motion.div
              key={feature.id}
              variants={itemVariants}
              className="relative rounded-2xl overflow-hidden cursor-pointer group"
              whileHover={{ 
                y: -15,
                scale: 1.03, 
                transition: { duration: 0.3, ease: "easeOut" }
              }}
              onClick={() => setActiveFeature(activeFeature === feature.id ? null : feature.id)}
            >
              {/* Glass morphism card effect */}
              <div className="absolute inset-0 rounded-2xl bg-white/40 backdrop-blur-xl border border-white/30 shadow-xl" />
              
              {/* Subtle gradient overlay on hover */}
              <motion.div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ 
                  background: `linear-gradient(210deg, transparent 0%, ${feature.color}10 100%)`,
                }}
              />
              
              <div className="relative p-8 z-10">
                {/* Modern icon with 3D effect and gradient */}
                <div 
                  className="w-16 h-16 rounded-xl flex items-center justify-center mb-6 relative group-hover:scale-110 transition-all duration-500"
                  style={{ 
                    background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}05)`,
                    boxShadow: `0 10px 25px -10px ${feature.color}40`
                  }}
                >
                  {/* Icon inner glow effect */}
                  <motion.div 
                    className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100"
                    style={{ 
                      background: feature.gradient,
                      opacity: 0,
                      transition: 'opacity 0.5s ease-out'
                    }}
                    animate={{
                      opacity: [0, 0.2, 0],
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatType: "reverse"
                    }}
                  />
                  
                  {/* Icon with color */}
                  <div className="relative z-10 text-xl" style={{ color: feature.color }}>
                    {feature.icon}
                  </div>
                </div>
                
                {/* Title and description with modern typography */}
                <h3 
                  className="text-xl md:text-2xl font-semibold mb-3 group-hover:translate-x-1 transition-transform duration-300"
                  style={{ color: feature.color }}
                >
                  {feature.title}
                </h3>
                
                <p className="text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                  {feature.description}
                </p>
                
                {/* Expandable details with smooth animation */}
                <AnimatePresence>
                  {activeFeature === feature.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                      className="mt-6 pt-5 border-t border-gray-200/50"
                    >
                      <h4 className="font-medium text-gray-800 mb-3">Key Benefits</h4>
                      <ul className="space-y-3">
                        {feature.benefits.map((benefit, index) => (
                          <motion.li
                            key={index}
                            className="flex items-start text-sm text-gray-600"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 + 0.2, duration: 0.5 }}
                          >
                            {/* Modern checkmark icon with gradient */}
                            <div 
                              className="w-5 h-5 mt-0.5 mr-3 rounded-full flex-shrink-0 flex items-center justify-center"
                              style={{ background: feature.gradient }}
                            >
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <span>{benefit}</span>
                          </motion.li>
                        ))}
                      </ul>
                      
                      {/* Modern learn more button with animation */}
                      <motion.button
                        className="mt-5 text-sm font-medium flex items-center"
                        style={{ color: feature.color }}
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        Learn more about {feature.title.toLowerCase()}
                        <svg className="w-4 h-4 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Modern expand/collapse indicator with smooth rotation */}
                <motion.div 
                  className="absolute bottom-6 right-6 w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    background: feature.gradient,
                    transform: activeFeature === feature.id ? 'rotate(45deg)' : 'rotate(0deg)',
                    transition: 'transform 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)'
                  }}
                >
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        
        {/* Modern gradient CTA with advanced hover effects */}
        <motion.div 
          className="mt-24 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <a 
            href="/auth"
            className="group relative inline-flex items-center justify-center gap-3 text-white font-medium py-5 px-10 rounded-xl overflow-hidden"
          >
            {/* Advanced gradient background with animated layers */}
            <div className="absolute inset-0 w-full h-full -z-10" 
                 style={{ 
                   background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                   boxShadow: `0 20px 40px -15px ${customGreen}60`
                 }}></div>
                 
            {/* Animated hover gradient with movement */}
            <div className="absolute inset-0 w-full h-full -z-5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" 
                 style={{ 
                   background: `linear-gradient(90deg, ${customGreen}70 0%, #06802e90 25%, ${customGreen}70 50%, #06802e90 75%, ${customGreen}70 100%)`,
                   backgroundSize: '200% 100%',
                   animation: 'gradientFlow 3s linear infinite'
                 }}></div>
            
            {/* Button content */}
            <span className="relative z-10 text-lg">Get Started Now</span>
            <svg className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            
            {/* Modern shine effect */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-5">
              <div className="absolute -left-[100%] top-0 h-full w-[300%] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[30deg] group-hover:animate-shine"></div>
            </div>
            
            {/* Subtle blur glow effect */}
            <div className="absolute inset-0 -z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"
                 style={{ 
                   background: customGreen,
                   filter: 'blur(40px)'
                 }}></div>
          </a>
        </motion.div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes gradientFlow {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        
        @keyframes shine {
          to {
            left: 100%;
          }
        }
        
        .group:hover .group-hover\\:animate-shine {
          animation: shine 1.2s forwards;
        }
        
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
      `}</style>
    </section>
  );
};

export default Features; 