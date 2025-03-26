"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

class Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  originalX: number;
  originalY: number;
  density: number;
  
  constructor(x: number, y: number, size: number, color: string, speedMultiplier = 1) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * size + 1;
    this.speedX = Math.random() * 2 - 1 * speedMultiplier;
    this.speedY = Math.random() * 2 - 1 * speedMultiplier;
    this.color = color;
    this.originalX = x;
    this.originalY = y;
    this.density = (Math.random() * 20) + 5;
  }
  
  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
  
  update(mouseX: number | null, mouseY: number | null) {
    if (mouseX !== null && mouseY !== null) {
      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const forceDirectionX = dx / distance;
      const forceDirectionY = dy / distance;
      const maxDistance = 100;
      const force = (maxDistance - distance) / maxDistance;
      
      if (distance < maxDistance) {
        this.x -= forceDirectionX * force * this.density;
        this.y -= forceDirectionY * force * this.density;
      } else {
        if (this.x !== this.originalX) {
          const dx = this.x - this.originalX;
          this.x -= dx / 10;
        }
        if (this.y !== this.originalY) {
          const dy = this.y - this.originalY;
          this.y -= dy / 10;
        }
      }
    }
    
    this.x += this.speedX;
    this.y += this.speedY;
    
    if (this.x < 0 || this.x > window.innerWidth) this.speedX *= -1;
    if (this.y < 0 || this.y > window.innerHeight) this.speedY *= -1;
  }
}

const Hero = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [mousePosition, setMousePosition] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [isLoaded, setIsLoaded] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  
  // For parallax effect - clamping values to prevent over-animation on scroll
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  // Fixed animation values that don't change with scroll
  const fixedY1 = 20; // Fixed y position for first group
  const fixedY2 = -20; // Fixed y position for second group

  // Initialize canvas and particles
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Recreate particles on resize
        const newParticles: Particle[] = [];
        const particleCount = Math.floor((canvas.width * canvas.height) / 9000);
        const mainColor = 'rgba(4, 148, 52, 0.2)'; // Custom green with transparency
        const accentColor = 'rgba(4, 148, 52, 0.15)'; // Custom green with less transparency
        
        for (let i = 0; i < particleCount; i++) {
          const x = Math.random() * canvas.width;
          const y = Math.random() * canvas.height;
          const color = Math.random() > 0.8 ? accentColor : mainColor;
          const speedMultiplier = Math.random() > 0.9 ? 2 : 1;
          newParticles.push(new Particle(x, y, 3, color, speedMultiplier));
        }
        
        setParticles(newParticles);
      }
    };
    
    // Initial setup
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Animation is ready
    setTimeout(() => setIsLoaded(true), 200);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Animation loop
  useEffect(() => {
    if (!canvasRef.current || particles.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationFrameId: number;
    
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        particle.update(mousePosition.x, mousePosition.y);
        particle.draw(ctx);
      });
      
      animationFrameId = window.requestAnimationFrame(render);
    };
    
    render();
    
    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [particles, mousePosition]);
  
  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePosition({ x, y });
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const buttonVariants = {
    hover: { 
      scale: 1.03,
      transition: { type: "spring", stiffness: 400, damping: 10 }
    },
    tap: { scale: 0.97 }
  };

  // Floating icons for file sharing
  const floatingIcons = [
    { icon: "file-text", delay: 0 },
    { icon: "lock-closed", delay: 0.5 },
    { icon: "cloud-upload", delay: 1 },
    { icon: "share", delay: 1.5 },
    { icon: "shield-check", delay: 2 },
  ];

  // Custom green color
  const customGreen = "#049434";

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center overflow-hidden bg-white pt-24 pb-16"
    >
      {/* Particle background */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full -z-10"
      />
      
      {/* Background grid and lights */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] -z-5"></div>
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-green-100 rounded-full opacity-40 blur-3xl -z-10"></div>
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-emerald-100 rounded-full opacity-30 blur-3xl -z-10"></div>
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-100 rounded-full opacity-20 blur-3xl -z-10"></div>
      <div className="absolute top-1/4 right-1/3 w-48 h-48 bg-yellow-100 rounded-full opacity-20 blur-3xl -z-10"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center">
        {/* Main content */}
        <div className="lg:w-7/12 text-center lg:text-left lg:pr-8">
          <motion.div 
            className="inline-flex items-center mb-5 bg-green-50 rounded-full px-3 py-1 border border-green-100" 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: customGreen }}></div>
            <span className="text-green-800 text-sm font-medium ml-2">Secure File Sharing Platform</span>
          </motion.div>

          <motion.h1 
            className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-transparent bg-clip-text mb-3"
            style={{ backgroundImage: `linear-gradient(to right, ${customGreen}, #06802e)` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            EMSI-Share
          </motion.h1>
          
          <motion.h2
            className="text-xl md:text-2xl font-medium text-gray-600 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            Share files with speed & security
          </motion.h2>
          
          <motion.p 
            className="subtitle-text text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto lg:mx-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            The modern, secure way to share your important files. With end-to-end encryption, seamless collaboration tools, and intuitive interface, EMSI-Share makes file sharing simple and safe.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Link href="/auth/register" passHref>
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 text-white font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-all duration-300"
                style={{ 
                  background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                  boxShadow: '0 4px 14px 0 rgba(4, 148, 52, 0.25)'
                }}
              >
                <span>Get Started</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </motion.button>
            </Link>
            
            <Link href="#features" passHref>
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 bg-white text-gray-700 font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-all duration-300"
                style={{ 
                  boxShadow: '0 4px 14px 0 rgba(0, 0, 0, 0.05)',
                  border: '1px solid rgba(4, 148, 52, 0.15)'
                }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Explore Features</span>
              </motion.button>
            </Link>
          </motion.div>
          
          {/* Feature highlight cards */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto lg:mx-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="bg-gradient-to-br from-white to-green-50 p-4 rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-shadow duration-300">
              <div className="mb-2 text-green-600" style={{ color: customGreen }}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">End-to-End Encryption</h3>
            </div>
            <div className="bg-gradient-to-br from-white to-green-50 p-4 rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-shadow duration-300">
              <div className="mb-2 text-green-600" style={{ color: customGreen }}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">Automatic Expiry</h3>
            </div>
            <div className="bg-gradient-to-br from-white to-green-50 p-4 rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-shadow duration-300">
              <div className="mb-2 text-green-600" style={{ color: customGreen }}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">Access Controls</h3>
            </div>
          </motion.div>
        </div>
        
        {/* Floating icons and logo - fixed non-scrolling animations */}
        <div className="lg:w-5/12 mt-12 lg:mt-0 relative h-80 lg:h-96">
          {/* Central logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            style={{ opacity }}
          >
            <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-full shadow-xl flex items-center justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center text-white" 
                   style={{ background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)` }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 22H18C20.2091 22 22 20.2091 22 18V8C22 5.79086 20.2091 4 18 4H13.2361C12.4785 4 11.786 3.56691 11.4472 2.87868L10.5528 1.12132C10.214 0.433094 9.52148 0 8.76393 0H4C1.79086 0 0 1.79086 0 4V18C0 20.2091 1.79086 22 4 22Z" fill="currentColor"/>
                </svg>
              </div>
            </div>
          </motion.div>
          
          {/* Floating icon elements - with fixed positions independent of scroll */}
          {floatingIcons.map((item, index) => {
            // Calculate position in a circle
            const angle = (index / floatingIcons.length) * Math.PI * 2;
            const x = Math.cos(angle) * 120;
            const y = Math.sin(angle) * 120;
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                }}
                style={{ 
                  x: x, 
                  y: y, 
                  opacity 
                }}
                transition={{ 
                  delay: item.delay,
                  duration: 0.5,
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div 
                  animate={{ 
                    y: index % 2 === 0 ? [fixedY1 * 0.5, fixedY1, fixedY1 * 0.7] : [fixedY2 * 0.7, fixedY2, fixedY2 * 0.5],
                    rotate: index % 2 === 0 ? [0, 5, 0] : [0, -5, 0]
                  }}
                  transition={{
                    repeat: Infinity,
                    repeatType: "reverse",
                    duration: 3 + index,
                    ease: "easeInOut"
                  }}
                  className={`w-14 h-14 md:w-16 md:h-16 bg-white shadow-lg rounded-2xl flex items-center justify-center`}
                  style={{ color: customGreen }}
                >
                  {item.icon === "file-text" && (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                  {item.icon === "lock-closed" && (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                  {item.icon === "cloud-upload" && (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 16L12 12L8 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12 12V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M20.39 18.39C21.3653 17.8583 22.1351 17.0169 22.5783 15.9986C23.0214 14.9804 23.1073 13.8432 22.824 12.7667C22.5407 11.6902 21.9039 10.7494 21.0147 10.1085C20.1254 9.46773 19.0432 9.16667 17.95 9.15H16.74C16.4373 7.93534 15.8732 6.79633 15.09 5.82299C14.3068 4.84965 13.3249 4.06579 12.2145 3.53287C11.104 2.99995 9.89354 2.73324 8.67488 2.75353C7.45622 2.77383 6.25876 3.08051 5.17048 3.64822C4.0822 4.21593 3.12305 5.02386 2.36766 6.01153C1.61226 6.99919 1.07937 8.1455 0.813534 9.36414C0.547698 10.5828 0.55453 11.8469 0.833963 13.0631C1.1134 14.2794 1.6578 15.4202 2.42 16.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                  {item.icon === "share" && (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18 8C19.6569 8 21 6.65685 21 5C21 3.34315 19.6569 2 18 2C16.3431 2 15 3.34315 15 5C15 6.65685 16.3431 8 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M6 15C7.65685 15 9 13.6569 9 12C9 10.3431 7.65685 9 6 9C4.34315 9 3 10.3431 3 12C3 13.6569 4.34315 15 6 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M18 22C19.6569 22 21 20.6569 21 19C21 17.3431 19.6569 16 18 16C16.3431 16 15 17.3431 15 19C15 20.6569 16.3431 22 18 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M8.59 13.51L15.42 17.49" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                  {item.icon === "shield-check" && (
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero; 