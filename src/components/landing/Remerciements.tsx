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
    { name: "Ayoub Makhlouf" },
    { name: "Abdellah Elberkaoui" },
    { name: "Saad Amhot" },
    { name: "Admin page Emsi" },
    { name: "Amina Bensouda" },
    { name: "Niama Bouacha" },
    { name: "Sahar Louazir" },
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
      </div>
    </section>
  );
};

export default Remerciements; 