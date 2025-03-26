"use client";

import { useRef } from 'react';
import Link from 'next/link';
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
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      text: "End-to-end encryption"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      text: "99.9% uptime guarantee"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      text: "No credit card required"
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      text: "Free tier available"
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

  return (
    <section ref={sectionRef} className="w-full py-32 relative overflow-hidden bg-gradient-to-b from-white to-green-50">
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 z-0"></div>
      
      {/* Animated glowing orbs with parallax */}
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
        
        <motion.div
          animate={{
            x: [0, 20, 0],
            y: [0, 20, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-blue-200/10 rounded-full opacity-30 blur-3xl"
        />
      </motion.div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={containerVariants}
          className="flex flex-col lg:flex-row gap-16 items-center"
        >
          {/* Left side - Content */}
          <div className="lg:w-1/2">
            <motion.div 
              variants={itemVariants}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-sm font-medium mb-6"
            >
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
              Ready to Get Started?
            </motion.div>
            
            <motion.h2 
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight"
            >
              Transform Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">File Sharing</span> Experience Today
            </motion.h2>
            
            <motion.p 
              variants={itemVariants}
              className="text-xl text-gray-700 mb-8 max-w-lg"
            >
              Join thousands of users who trust EMSI-Share with their files. 
              Our platform combines security, speed, and simplicity for the ultimate file-sharing solution.
            </motion.p>
            
            {/* Feature list */}
            <motion.ul variants={itemVariants} className="space-y-4 mb-10">
              {features.map((feature, index) => (
                <motion.li 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                  className="flex items-center text-gray-700"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-3">
                    {feature.icon}
                  </span>
                  <span>{feature.text}</span>
                </motion.li>
              ))}
            </motion.ul>
            
            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                href="/auth/register"
                className="group inline-block bg-gradient-to-r from-green-600 to-emerald-500 text-white font-medium py-4 px-8 rounded-xl transition-all duration-300 shadow-xl hover:shadow-green-200/50 hover:translate-y-[-2px] relative overflow-hidden text-center"
              >
                <span className="relative z-10 text-lg flex items-center justify-center">
                  Get Started Free
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
                
                {/* Button hover effect */}
                <span className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                
                {/* Glow effect */}
                <span className="absolute inset-0 -z-10 bg-gradient-to-r from-green-400 to-emerald-300 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300"></span>
              </Link>
              
              <Link 
                href="/about"
                className="group bg-white/80 backdrop-blur-sm text-green-600 border-2 border-green-500 font-medium py-4 px-8 rounded-xl shadow-sm hover:shadow-md hover:bg-green-50 transition-all duration-300 relative overflow-hidden text-center"
              >
                <span className="relative z-10">See How It Works</span>
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </Link>
            </motion.div>
          </div>
          
          {/* Right side - 3D Card UI */}
          <motion.div 
            variants={floatingAnimation}
            className="lg:w-1/2"
          >
            <div className="relative">
              {/* Premium effect with floating cards */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="relative z-10"
              >
                {/* Main premium card */}
                <div className="bg-white rounded-3xl shadow-2xl border border-green-100 p-8 overflow-hidden relative backdrop-blur-sm">
                  {/* Gradient header */}
                  <div className="absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full opacity-90"></div>
                  
                  {/* Premium badge */}
                  <div className="absolute top-6 right-6 z-10 bg-gradient-to-r from-amber-400 to-amber-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
                    PREMIUM
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Premium Business Plan</h3>
                  <p className="text-gray-600 mb-6">Ideal for teams and businesses</p>
                  
                  <div className="flex items-baseline mb-6">
                    <span className="text-5xl font-bold text-green-600">$24</span>
                    <span className="text-gray-500 ml-2">/ month per user</span>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {[
                      "Unlimited file storage",
                      "Advanced sharing controls",
                      "Team collaboration tools",
                      "Version history",
                      "Priority support",
                      "Custom branding"
                    ].map((feature, index) => (
                      <motion.li 
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
                        transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                        className="flex items-center text-gray-700"
                      >
                        <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </motion.li>
                    ))}
                  </ul>
                  
                  <button className="w-full bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl py-3 font-medium hover:shadow-lg hover:shadow-green-200/30 transition-all duration-300 hover:-translate-y-1">
                    Start 14-Day Free Trial
                  </button>
                  
                  <p className="text-center text-sm text-gray-500 mt-4">No credit card required for trial</p>
                </div>
              </motion.div>
              
              {/* Secondary floating cards */}
              <motion.div 
                initial={{ opacity: 0, x: -60, y: -30 }}
                animate={inView ? { opacity: 0.9, x: -120, y: -60 } : { opacity: 0, x: -60, y: -30 }}
                transition={{ duration: 0.7, delay: 0.5 }}
                className="absolute top-0 left-0 w-64 h-48 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-green-100 p-4 z-0 transform -rotate-6"
              >
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 rounded-md bg-green-100 flex items-center justify-center text-green-600 mr-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900">Analytics</h4>
                </div>
                <p className="text-gray-600 text-sm">Track who viewed and downloaded your files with detailed analytics.</p>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, x: 60, y: 50 }}
                animate={inView ? { opacity: 0.9, x: 100, y: 100 } : { opacity: 0, x: 60, y: 50 }}
                transition={{ duration: 0.7, delay: 0.6 }}
                className="absolute bottom-0 right-0 w-72 h-40 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-green-100 p-4 z-0 transform rotate-3"
              >
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 rounded-md bg-emerald-100 flex items-center justify-center text-emerald-600 mr-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900">Security</h4>
                </div>
                <p className="text-gray-600 text-sm">Military-grade encryption and access controls for complete peace of mind.</p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
        
        {/* Trust logos section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-28 text-center"
        >
          <p className="text-gray-400 text-sm uppercase tracking-wider font-medium mb-8">Our Security Partners</p>
          <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-8">
            {/* These would be actual partner logos */}
            <div className="w-24 h-12 bg-white rounded-md shadow-sm border border-gray-100 flex items-center justify-center">
              <div className="text-gray-400 font-medium">PARTNER</div>
            </div>
            <div className="w-24 h-12 bg-white rounded-md shadow-sm border border-gray-100 flex items-center justify-center">
              <div className="text-gray-400 font-medium">PARTNER</div>
            </div>
            <div className="w-24 h-12 bg-white rounded-md shadow-sm border border-gray-100 flex items-center justify-center">
              <div className="text-gray-400 font-medium">PARTNER</div>
            </div>
            <div className="w-24 h-12 bg-white rounded-md shadow-sm border border-gray-100 flex items-center justify-center">
              <div className="text-gray-400 font-medium">PARTNER</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CallToAction; 