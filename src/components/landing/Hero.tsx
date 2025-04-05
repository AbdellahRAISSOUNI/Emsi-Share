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
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden bg-gray-50 pt-24 pb-16"
    >
      {/* Particle background */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full -z-10"
      />
      
      {/* Background grid and lights */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.1] -z-5"></div>
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-green-100 rounded-full opacity-70 blur-3xl -z-10"></div>
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-emerald-200 rounded-full opacity-60 blur-3xl -z-10"></div>
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-100 rounded-full opacity-50 blur-3xl -z-10"></div>
      <div className="absolute top-1/4 right-1/3 w-48 h-48 bg-yellow-100 rounded-full opacity-50 blur-3xl -z-10"></div>

      {/* Enhanced background elements */}
      <div className="absolute inset-0 bg-[url('/images/grid-pattern.svg')] bg-center opacity-[0.1] -z-5"></div>
      <div 
        className="absolute -top-20 -left-20 w-[60rem] h-[60rem] rounded-full opacity-60 blur-[120px] -z-10 animate-pulse-slow"
        style={{ background: `radial-gradient(circle, ${customGreen}80 0%, ${customGreen}30 70%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute -bottom-32 -right-20 w-[50rem] h-[50rem] rounded-full opacity-50 blur-[120px] -z-10 animate-pulse-slow-reverse"
        style={{ background: `radial-gradient(circle, ${customGreen}70 0%, ${customGreen}25 70%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute top-1/3 right-1/4 w-[35rem] h-[35rem] rounded-full opacity-50 blur-[120px] -z-10 animate-float-slow"
        style={{ background: `radial-gradient(circle, ${customGreen}60 0%, rgba(157, 214, 255, 0.4) 70%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute bottom-1/4 left-1/3 w-[30rem] h-[30rem] rounded-full opacity-40 blur-[100px] -z-10 animate-float-slow-reverse"
        style={{ background: `radial-gradient(circle, rgba(255, 220, 157, 0.5) 0%, ${customGreen}35 70%, transparent 100%)` }}
      ></div>
      
      {/* Additional animated gradient lights */}
      <div 
        className="absolute top-20 right-10 w-[40rem] h-[40rem] rounded-full opacity-45 blur-[120px] -z-10 animate-float-slow-medium"
        style={{ background: `radial-gradient(circle, ${customGreen}40 0%, rgba(223, 255, 157, 0.35) 50%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute top-1/2 left-10 w-[38rem] h-[38rem] rounded-full opacity-45 blur-[120px] -z-10 animate-pulse-slow-medium"
        style={{ background: `radial-gradient(circle, rgba(157, 243, 255, 0.5) 0%, ${customGreen}35 60%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute -bottom-10 left-1/4 w-[45rem] h-[45rem] rounded-full opacity-50 blur-[150px] -z-10 animate-float-slow-reverse-medium"
        style={{ background: `radial-gradient(circle, ${customGreen}65 0%, rgba(255, 200, 157, 0.3) 60%, transparent 100%)` }}
      ></div>
      <div 
        className="absolute bottom-1/3 right-1/3 w-[35rem] h-[35rem] rounded-full opacity-45 blur-[120px] -z-10 animate-pulse-slow-medium"
        style={{ background: `radial-gradient(circle, rgba(157, 255, 213, 0.6) 0%, ${customGreen}30 50%, transparent 100%)` }}
      ></div>
      
      {/* Moving light streaks */}
      <div className="absolute inset-0 overflow-hidden opacity-60 -z-5">
        <div className="light-streak light-streak-1"></div>
        <div className="light-streak light-streak-2"></div>
        <div className="light-streak light-streak-3"></div>
      </div>

      {/* Animated grid lines */}
      <div className="absolute inset-0 overflow-hidden -z-5">
        <div className="absolute inset-0 bg-grid-lines opacity-[0.07]"></div>
      </div>

      {/* Decorative floating elements to fill empty spaces */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top left decorative elements */}
        <motion.div 
          className="absolute top-24 left-16 opacity-70"
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-green-500" style={{ color: `${customGreen}70` }}>
            <path d="M21 8V21H3V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M23 3H1V8H23V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 12H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute top-44 left-32 opacity-60"
          animate={{ 
            y: [0, 10, 0],
            rotate: [0, -5, 0]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-green-600" style={{ color: `${customGreen}80` }}>
            <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 16V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 8H12.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        {/* Top right decorative elements */}
        <motion.div 
          className="absolute top-32 right-28 opacity-70"
          animate={{ 
            y: [0, 12, 0],
            x: [0, -5, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-emerald-500" style={{ color: `${customGreen}90` }}>
            <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute top-56 right-48 opacity-60"
          animate={{ 
            y: [0, -15, 0],
            rotate: [0, 8, 0]
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-green-500" style={{ color: `${customGreen}70` }}>
            <path d="M17 7L7 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M17 17H7V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        {/* Bottom left area */}
        <motion.div 
          className="absolute bottom-40 left-24 opacity-70"
          animate={{ 
            y: [0, 10, 0],
            x: [0, 5, 0], 
            rotate: [0, -5, 0]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-green-600" style={{ color: `${customGreen}80` }}>
            <path d="M7 10V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 14V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M19 10H5C3.89543 10 3 10.8954 3 12V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V12C21 10.8954 20.1046 10 19 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute bottom-24 left-40 opacity-60"
          animate={{ 
            y: [0, -8, 0],
            rotate: [0, 10, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-emerald-600" style={{ color: `${customGreen}` }}>
            <path d="M4 16L8.586 11.414C8.96106 11.0391 9.46967 10.8284 10 10.8284C10.5303 10.8284 11.0389 11.0391 11.414 11.414L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 14L15.586 12.414C15.9611 12.0391 16.4697 11.8284 17 11.8284C17.5303 11.8284 18.0389 12.0391 18.414 12.414L20 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        {/* Bottom right area */}
        <motion.div 
          className="absolute bottom-32 right-36 opacity-70"
          animate={{ 
            y: [0, -12, 0],
            x: [0, -6, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-green-500" style={{ color: `${customGreen}70` }}>
            <path d="M18 8H17C16.4477 8 16 8.44772 16 9V21C16 21.5523 16.4477 22 17 22H18C18.5523 22 19 21.5523 19 21V9C19 8.44772 18.5523 8 18 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 2H11C10.4477 2 10 2.44772 10 3V21C10 21.5523 10.4477 22 11 22H12C12.5523 22 13 21.5523 13 21V3C13 2.44772 12.5523 2 12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M6 14H5C4.44772 14 4 14.4477 4 15V21C4 21.5523 4.44772 22 5 22H6C6.55228 22 7 21.5523 7 21V15C7 14.4477 6.55228 14 6 14Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        <motion.div 
          className="absolute bottom-16 right-16 opacity-60"
          animate={{ 
            y: [0, 15, 0],
            rotate: [0, -8, 0]
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
               className="text-emerald-500" style={{ color: `${customGreen}90` }}>
            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 15V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        
        {/* Additional decorative dots */}
        <motion.div
          className="absolute top-40 left-56 w-4 h-4 rounded-full"
          style={{ background: `${customGreen}50` }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 5, repeat: Infinity }}
        ></motion.div>
        
        <motion.div
          className="absolute top-16 right-64 w-3 h-3 rounded-full"
          style={{ background: `${customGreen}40` }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 4, repeat: Infinity, delay: 1 }}
        ></motion.div>
        
        <motion.div
          className="absolute bottom-24 left-96 w-5 h-5 rounded-full"
          style={{ background: `${customGreen}30` }}
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 6, repeat: Infinity, delay: 2 }}
        ></motion.div>
        
        <motion.div
          className="absolute bottom-56 right-96 w-4 h-4 rounded-full"
          style={{ background: `${customGreen}60` }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 7, repeat: Infinity, delay: 3 }}
        ></motion.div>
        
        {/* Abstract geometric shapes */}
        <motion.div 
          className="absolute top-72 left-72 w-20 h-1 rounded-full opacity-40"
          style={{ background: `linear-gradient(90deg, transparent, ${customGreen}, transparent)` }}
          animate={{ scaleX: [1, 1.5, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        ></motion.div>
        
        <motion.div 
          className="absolute top-1/3 right-20 w-16 h-16 rounded-full opacity-20"
          style={{ 
            background: `conic-gradient(from 180deg at 50% 50%, ${customGreen}20, ${customGreen}80, ${customGreen}20)`,
            border: `1px solid ${customGreen}30` 
          }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        ></motion.div>
        
        <motion.div 
          className="absolute bottom-40 right-1/4 w-24 h-4 rounded-lg opacity-30"
          style={{ background: `linear-gradient(90deg, ${customGreen}40, transparent)` }}
          animate={{ x: [0, 30, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        ></motion.div>
        
        <motion.div
          className="absolute top-1/2 left-16 w-6 h-6 opacity-20"
          style={{ border: `2px solid ${customGreen}60` }}
          animate={{ rotate: [0, 90], scale: [1, 1.2, 1] }}
          transition={{ duration: 9, repeat: Infinity }}
        ></motion.div>
        
        <motion.div
          className="absolute bottom-1/3 left-1/3 w-12 h-12 opacity-30"
          style={{ 
            borderTop: `3px solid ${customGreen}70`,
            borderRight: `3px solid transparent`,
            borderRadius: '50%'
          }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        ></motion.div>
        
        <motion.div
          className="absolute bottom-20 right-40 opacity-20"
          animate={{ rotate: [0, 360], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 10, repeat: Infinity }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke={`${customGreen}80`} strokeWidth="1" strokeDasharray="40" strokeDashoffset="0" />
          </svg>
        </motion.div>
        
        <motion.div
          className="absolute top-28 right-1/3 opacity-30"
          animate={{ rotate: [0, 180, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="12,2 15,22 12,18 9,22" stroke={`${customGreen}90`} strokeWidth="1" fill="none" />
          </svg>
        </motion.div>
        
        <motion.div
          className="absolute top-40 right-1/2 w-10 h-10 opacity-20"
          style={{ background: `radial-gradient(circle, ${customGreen}50 0%, transparent 70%)` }}
          animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 8, repeat: Infinity }}
        ></motion.div>
      </div>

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
            className="text-xl md:text-2xl font-black text-gray-900 mb-6"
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
            <Link href="/auth" passHref>
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 text-white font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer hover:shadow-lg"
                style={{ 
                  background: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                  boxShadow: '0 4px 14px 0 rgba(4, 148, 52, 0.25)'
                }}
              >
                <span>Get Started</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </motion.button>
            </Link>
            
            <Link href="https://www.paypal.com/paypalme/abdellah.raissouni.pro@gmail.com" passHref target="_blank" rel="noopener noreferrer">
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 bg-white text-gray-700 font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer hover:shadow-md hover:bg-gray-50"
                style={{ 
                  boxShadow: '0 4px 14px 0 rgba(0, 0, 0, 0.05)',
                  border: '1px solid rgba(4, 148, 52, 0.15)'
                }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Contribute</span>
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
            <motion.div 
              className="bg-gradient-to-br from-white to-green-50 p-5 rounded-xl shadow-md border border-green-100 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden relative group"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative z-10">
                <div className="mb-3 text-green-600 flex items-center" style={{ color: customGreen }}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <h3 className="font-semibold text-gray-900 ml-2">End-to-End Encryption</h3>
                </div>
                <p className="text-gray-600 text-sm mt-1 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-20 transition-all duration-300">
                  Your data is fully encrypted from the moment you upload until it reaches its destination.
                </p>
              </div>
              <motion.div 
                className="absolute bottom-0 left-0 w-full h-1 bg-green-500" 
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
              <div className="absolute -right-12 -top-12 w-24 h-24 bg-green-100 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-white to-green-50 p-5 rounded-xl shadow-md border border-green-100 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden relative group"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative z-10">
                <div className="mb-3 text-green-600 flex items-center" style={{ color: customGreen }}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-semibold text-gray-900 ml-2">Automatic Expiry</h3>
                </div>
                <p className="text-gray-600 text-sm mt-1 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-20 transition-all duration-300">
                  Set automatic time limits for shared content or limit the number of downloads.
                </p>
              </div>
              <motion.div 
                className="absolute bottom-0 left-0 w-full h-1 bg-green-500" 
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
              <div className="absolute -right-12 -top-12 w-24 h-24 bg-green-100 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-white to-green-50 p-5 rounded-xl shadow-md border border-green-100 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden relative group"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative z-10">
                <div className="mb-3 text-green-600 flex items-center" style={{ color: customGreen }}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="font-semibold text-gray-900 ml-2">Access Controls</h3>
                </div>
                <p className="text-gray-600 text-sm mt-1 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-20 transition-all duration-300">
                  Define precise access permissions for individuals or teams within your organization.
                </p>
              </div>
              <motion.div 
                className="absolute bottom-0 left-0 w-full h-1 bg-green-500" 
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
              <div className="absolute -right-12 -top-12 w-24 h-24 bg-green-100 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            </motion.div>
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