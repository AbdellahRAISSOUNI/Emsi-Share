"use client";

import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Image from 'next/image';

type Contributor = {
  name: string;
};

type DotStyle = {
  width: string;
  height: string;
  top: string;
  left: string;
  opacity: number;
  filter: string;
};

const Remerciements = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // State for generated styles to avoid client/server mismatch
  const [dotStyles, setDotStyles] = useState<DotStyle[]>([]);
  const [heartStyles, setHeartStyles] = useState<any[]>([]);
  
  // Generate deterministic styles on client side only
  useEffect(() => {
    const dotStylesArr = [...Array(5)].map((_, i) => ({
      width: `${4 + i}px`,
      height: `${4 + i}px`,
      top: `${20 + i * 15}%`,
      left: `${10 + i * 15}%`,
      opacity: 0.3 + (i * 0.1),
      filter: `blur(${i * 0.2}px)`
    }));
    
    const heartStylesArr = [...Array(5)].map((_, i) => ({
      initial: { 
        x: i * 20 - 40,
        y: 100,
        scale: 0.6 + (i * 0.1),
        opacity: 0.3,
        rotate: -10 + (i * 5)
      },
      animate: { 
        y: [100, -20],
        opacity: [0.3, 0.8, 0],
      },
      transition: { 
        duration: 5 + i,
        repeat: Infinity,
        delay: i * 0.8 + 2
      },
      style: {
        left: `${20 + (i * 15)}%`,
      },
      size: 4 + Math.floor(i/2)
    }));
    
    setDotStyles(dotStylesArr);
    setHeartStyles(heartStylesArr);
  }, []);

  // Parallax effect for background elements
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const translateY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
  
  // Custom green colors to match theme
  const customGreen = "#16a34a";
  const customBgLight = "#ecfdf5";
  const customBgMedium = "#d1fae5";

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

  // Card hover animation variants
  const cardVariants = {
    hover: {
      y: -15,
      scale: 1.05,
      rotate: -1,
      boxShadow: "0 30px 60px -15px rgba(22, 163, 74, 0.25)",
      transition: {
        duration: 0.3,
        type: "spring",
        stiffness: 300,
        damping: 15
      }
    }
  };

  // Staggered appearance animation for letters
  const letterVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.03,
        duration: 0.4,
        ease: "easeOut"
      }
    })
  };

  const contributors: Contributor[] = [
    { name: "Ahmed El Amrani" },
    { name: "Sophia Martinez" },
    { name: "Mohamed Ali" },
    { name: "Sarah Johnson" },
    { name: "Youssef Benali" },
    { name: "Nadia Zaki" },
    { name: "Omar Tazi" },
    { name: "Leila Mansouri" }
  ];

  return (
    <section
      ref={sectionRef}
      id="remerciements"
      className="py-20 md:py-32 relative overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${customBgLight}, ${customBgMedium}, ${customBgLight})`,
        backgroundSize: '400% 400%',
      }}
    >
      {/* Modern animated background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Dynamic grid background */}
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        
        {/* Light streaks */}
        <div className="light-streak light-streak-1" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}60, transparent)` }}></div>
        <div className="light-streak light-streak-2" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}50, transparent)` }}></div>
        <div className="light-streak light-streak-3" style={{ background: `linear-gradient(90deg, transparent, ${customGreen}70, transparent)` }}></div>
        
        {/* Floating orbs */}
        <div className="animated-shape" style={{ top: '10%', left: '5%', width: '300px', height: '300px' }}>
          <div className="glow-effect" style={{ 
            width: '100%', 
            height: '100%', 
            background: `radial-gradient(circle, ${customGreen}30 0%, transparent 70%)`,
            animationDelay: '0s'
          }}></div>
        </div>
        
        <div className="animated-shape" style={{ top: '60%', right: '5%', width: '250px', height: '250px', animationDelay: '2s' }}>
          <div className="glow-effect" style={{ 
            width: '100%', 
            height: '100%', 
            background: `radial-gradient(circle, ${customGreen}20 0%, transparent 70%)`,
            animationDelay: '1s'
          }}></div>
        </div>
        
        <div className="animated-shape" style={{ top: '30%', right: '15%', width: '180px', height: '180px', animationDelay: '1.5s' }}>
          <div className="glow-effect" style={{ 
            width: '100%', 
            height: '100%', 
            background: `radial-gradient(circle, ${customGreen}25 0%, transparent 70%)`,
            animationDelay: '0.5s'
          }}></div>
        </div>
      </div>
      
      {/* Animated geometric shapes */}
      <motion.div 
        className="absolute top-40 left-[20%] w-8 h-8 bg-green-400/30 backdrop-blur-md rounded-lg z-0"
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 45, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          duration: 8, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
      ></motion.div>

      <motion.div 
        className="absolute bottom-40 right-[25%] w-12 h-12 bg-green-500/20 backdrop-blur-md rounded-full z-0"
        animate={{ 
          y: [0, 30, 0],
          x: [0, -15, 0],
          scale: [1, 1.2, 1]
        }}
        transition={{ 
          duration: 12, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
      ></motion.div>

      <motion.div 
        className="absolute top-1/4 right-[35%] w-16 h-16 border-2 border-green-400/40 backdrop-blur-md rounded-lg z-0"
        animate={{ 
          y: [0, -40, 0],
          rotate: [0, 90, 0],
        }}
        transition={{ 
          duration: 15, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
      ></motion.div>
      
      <motion.div 
        className="absolute bottom-1/4 left-[30%] w-20 h-20 border border-green-300/30 backdrop-blur-md rounded-full z-0"
        animate={{ 
          y: [0, 30, 0],
          x: [0, 20, 0],
          rotate: [0, -60, 0],
        }}
        transition={{ 
          duration: 18, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
      ></motion.div>
      
      {/* Main content container with z-index to display above backgrounds */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <div className="w-16 h-16 relative mb-4">
              <Image 
                src="/Emsi-share.png" 
                alt="EMSI-Share Logo" 
                fill
                className="object-contain"
              />
            </div>
          </motion.div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-8">
            <span className="bg-clip-text text-transparent" style={{ 
              backgroundImage: `linear-gradient(to right, ${customGreen}, #08b040)`
            }}>
              Special Thanks
            </span>
          </h2>
        </div>
        
        {/* Section Title with Animation */}
        <div className="text-center mb-20">
          <motion.div 
            ref={ref}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={0}
            variants={fadeInUpVariants}
            className="mb-8"
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-4 relative inline-block">
              <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-400">
                Remerciements
              </span>
              <motion.span 
                className="absolute -bottom-2 left-0 w-full h-3 z-0 opacity-20 bg-green-500"
                animate={{ width: ["0%", "100%", "90%"] }}
                transition={{ duration: 1.5, times: [0, 0.7, 1], ease: "easeInOut", delay: 0.5 }}
              ></motion.span>
            </h2>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="text-gray-600 max-w-xl mx-auto mt-6 text-lg"
            >
              Je tiens à remercier chaleureusement toutes les personnes exceptionnelles qui ont contribué 
              à la réalisation de ce projet.
            </motion.p>
            
            <motion.div 
              initial={{ width: 0 }}
              animate={inView ? { width: 120 } : { width: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="h-1 mx-auto bg-green-400 rounded-full mt-8 opacity-70"
            ></motion.div>
          </motion.div>
        </div>
        
        {/* Contributors Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {contributors.map((contributor, index) => (
            <motion.div
              key={contributor.name}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              custom={index + 1}
              variants={{
                ...fadeInUpVariants,
                hover: cardVariants.hover
              }}
              whileHover="hover"
              className="bg-white/60 backdrop-blur-xl rounded-xl p-6 shadow-lg border border-green-100/40 overflow-hidden group relative"
            >
              {/* Modern gradient background that shifts on hover */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-green-50 to-white -z-10 opacity-80"
                initial={{ opacity: 0.8 }}
                whileHover={{ 
                  background: "linear-gradient(to bottom right, rgba(240, 253, 244, 0.8), rgba(220, 252, 231, 0.8), rgba(240, 253, 244, 0.8))",
                  backgroundSize: "200% 200%",
                  backgroundPosition: ["0% 0%", "100% 100%"]
                }}
                transition={{ duration: 1 }}
              ></motion.div>
              
              {/* Subtle border highlight */}
              <motion.div 
                className="absolute -inset-0.5 bg-gradient-to-tr from-green-400/20 to-emerald-500/30 rounded-xl opacity-0 group-hover:opacity-100 -z-5 blur-sm"
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              ></motion.div>
              
              {/* Modern decorative elements */}
              <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-green-400/50 to-transparent"></div>
              <div className="absolute bottom-0 right-0 w-1/2 h-0.5 bg-gradient-to-r from-green-400/30 to-transparent"></div>
              
              {/* Corner elements */}
              <div className="absolute top-0 right-0">
                <svg width="45" height="45" viewBox="0 0 45 45" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 0L45 0L45 45Z" fill="#16a34a" fillOpacity="0.07"/>
                </svg>
              </div>
              
              <div className="absolute bottom-0 left-0 transform rotate-180">
                <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 0L25 0L25 25Z" fill="#16a34a" fillOpacity="0.07"/>
                </svg>
              </div>
              
              {/* Subtle dot pattern */}
              <div className="absolute inset-0 opacity-10 bg-dots-pattern mix-blend-overlay"></div>
              
              {/* Professional name display */}
              <div className="relative z-10 flex flex-col h-full justify-center items-center pt-1">
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="text-center"
                >
                  <h3 className="font-medium text-xl tracking-tight text-gray-800 group-hover:text-green-800">
                    {contributor.name}
                  </h3>
                  
                  <motion.div 
                    className="h-px w-0 bg-gradient-to-r from-green-300 via-green-500 to-green-300 mx-auto mt-2 group-hover:w-full"
                    transition={{ duration: 0.3 }}
                  ></motion.div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Enhanced Gratitude message section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-24 relative"
        >
          {/* Clean professional background with subtle depth */}
          <div className="absolute inset-0 -m-8 bg-gradient-to-b from-white to-green-50 rounded-2xl opacity-90"></div>
          <div className="absolute inset-0 -m-8 border border-green-200/30 rounded-2xl shadow-[0_0_60px_rgba(22,163,74,0.1)]"></div>
          
          {/* Professional card with subtle green elements */}
          <div className="relative rounded-2xl overflow-hidden backdrop-blur-sm z-10">
            {/* Top decorative line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-200 via-green-400 to-green-200"></div>
            
            {/* Minimalist content container */}
            <div className="bg-white/90 py-16 px-10 md:px-16">
              <div className="max-w-3xl mx-auto">
                {/* Elegant icon */}
                <div className="flex justify-center mb-12">
                  <div className="relative inline-block">
                    <svg className="w-14 h-14 text-green-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z" 
                        fill="currentColor" opacity="0.2" />
                      <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.03L12 21.35Z" 
                        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="absolute inset-0 bg-green-400/10 blur-xl rounded-full"></div>
                  </div>
                </div>
                
                {/* Professional typography with elegant spacing */}
                <div className="text-center space-y-8">
                  <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
                    <span className="relative inline-block">
                      <span className="relative z-10">Et à tous ceux qui ont cru en ce projet</span>
                      <span className="absolute bottom-1 left-0 w-full h-1 bg-green-200/50 -z-10"></span>
                    </span>
                  </h3>
                  
                  <div className="h-px w-20 mx-auto bg-gradient-to-r from-transparent via-green-300 to-transparent"></div>
                  
                  <p className="text-gray-600 text-lg leading-relaxed max-w-2xl mx-auto">
                    Je remercie également tous les enseignants, amis et membres de famille qui m'ont encouragé 
                    et soutenu tout au long de ce parcours.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Professional decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 -mt-10 -mr-10">
              <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="50" fill="url(#paint0_radial)" fillOpacity="0.08" />
                <defs>
                  <radialGradient id="paint0_radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" 
                    gradientTransform="translate(50 50) rotate(90) scale(50)">
                    <stop stopColor="#16A34A" />
                    <stop offset="1" stopColor="#16A34A" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
            
            <div className="absolute bottom-0 left-0 w-40 h-40 -mb-16 -ml-16">
              <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="50" fill="url(#paint1_radial)" fillOpacity="0.05" />
                <defs>
                  <radialGradient id="paint1_radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" 
                    gradientTransform="translate(50 50) rotate(90) scale(50)">
                    <stop stopColor="#16A34A" />
                    <stop offset="1" stopColor="#16A34A" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
            
            {/* Subtle accent dots */}
            {dotStyles.map((style, i) => (
              <div 
                key={`dot-${i}`}
                className="absolute rounded-full bg-green-400/20" 
                style={{
                  ...style
                }}
              ></div>
            ))}
            
            {/* Heart symbols floating up */}
            {heartStyles.map((config, i) => (
              <motion.div
                key={`heart-${i}`}
                className="absolute text-green-500"
                initial={config.initial}
                animate={config.animate}
                transition={config.transition}
                style={config.style}
              >
                <svg className={`w-${config.size} h-${config.size}`} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </motion.div>
            ))}
            
            {/* Professional accent shapes */}
            <svg className="absolute top-0 right-0 w-28 h-28 text-green-500/10 transform translate-x-1/4 -translate-y-1/4" fill="currentColor" viewBox="0 0 100 100">
              <path d="M100 0H0V100A100 100 0 0 0 100 0Z"></path>
            </svg>
            
            <svg className="absolute bottom-0 left-0 w-28 h-28 text-green-500/10 transform -translate-x-1/4 translate-y-1/4" fill="currentColor" viewBox="0 0 100 100">
              <path d="M0 100H100V0A100 100 0 0 0 0 100Z"></path>
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Remerciements; 