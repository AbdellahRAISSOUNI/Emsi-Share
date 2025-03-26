"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const features = [
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Enterprise-Grade Security",
    description: "End-to-end encryption with AES-256 standards. Your files are protected with the same security protocols used by major financial institutions.",
    bgColor: "from-green-400/20 to-emerald-300/20",
    iconBg: "from-green-400/80 to-green-500/80"
  },
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Lightning Fast Transfers",
    description: "Our optimized infrastructure ensures rapid upload and download speeds, with multi-threaded transfers for files of any size.",
    bgColor: "from-emerald-400/20 to-green-300/20",
    iconBg: "from-emerald-400/80 to-emerald-500/80"
  },
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
    ),
    title: "Intuitive Interface",
    description: "Designed with UX best practices for effortless file management. Organize, share, and collaborate with minimal clicks.",
    bgColor: "from-green-300/20 to-emerald-400/20",
    iconBg: "from-green-500/80 to-green-600/80"
  },
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: "Zero-Knowledge Privacy",
    description: "We can't access your data. Our zero-knowledge architecture ensures that only you and your designated recipients can view your files.",
    bgColor: "from-emerald-400/20 to-green-400/20",
    iconBg: "from-emerald-500/80 to-emerald-600/80"
  },
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "99.9% Guaranteed Uptime",
    description: "Access your files anytime with our globally distributed servers. We maintain 99.9% uptime, even during peak traffic periods.",
    bgColor: "from-green-400/20 to-green-300/20",
    iconBg: "from-green-500/80 to-green-400/80"
  },
  {
    icon: (
      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    title: "Real-Time Collaboration",
    description: "Work seamlessly with your team through real-time comments, version control, and integration with popular productivity tools.",
    bgColor: "from-emerald-300/20 to-emerald-400/20",
    iconBg: "from-emerald-600/80 to-emerald-500/80"
  }
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0], index: number }) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6, 
        delay: index * 0.1,
        ease: [0.215, 0.61, 0.355, 1]
      } 
    }
  };

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={variants}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="group relative"
    >
      {/* Card with 3D effect */}
      <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-gray-100 p-8 h-full transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-green-100/50 group-hover:border-green-200 overflow-hidden">
        {/* Background gradient with animation */}
        <div className={`absolute inset-0 bg-gradient-to-br ${feature.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
        
        {/* Content */}
        <div className="relative z-10">
          <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.iconBg} flex items-center justify-center mb-6 shadow-lg transform transition-transform duration-300 group-hover:scale-110 text-white`}>
            {feature.icon}
          </div>
          
          <h3 className="font-bold text-2xl mb-3 text-gray-800 group-hover:text-green-700 transition-colors duration-300">
            {feature.title}
          </h3>
          
          <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">
            {feature.description}
          </p>
          
          {/* Learn more link */}
          <div className="mt-6 overflow-hidden h-8">
            <motion.div
              initial={{ y: 30 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="text-green-600 flex items-center font-medium opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
            >
              Learn more
              <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </motion.div>
          </div>
        </div>
      </div>
      
      {/* Shadow/3D effect elements */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-green-600/0 via-green-500/0 to-emerald-500/0 group-hover:from-green-600/10 group-hover:via-green-500/10 group-hover:to-emerald-500/10 rounded-2xl blur z-0 transition-all duration-300"></div>
    </motion.div>
  );
};

const Features = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [headingRef, headingInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Parallax effect
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity1 = useTransform(scrollYProgress, [0, 0.3, 0.6], [0, 1, 0]);
  const opacity2 = useTransform(scrollYProgress, [0.3, 0.6, 0.9], [0, 1, 0]);

  return (
    <section ref={sectionRef} className="w-full py-24 bg-gradient-to-b from-white to-green-50 relative overflow-hidden">
      {/* Animated background elements with parallax */}
      <motion.div style={{ y: y1, opacity: opacity1 }} className="absolute top-20 right-0 w-96 h-96 bg-green-200 rounded-full opacity-30 blur-3xl -z-10" />
      <motion.div style={{ y: y2, opacity: opacity2 }} className="absolute bottom-20 left-0 w-96 h-96 bg-emerald-200 rounded-full opacity-30 blur-3xl -z-10" />
      
      {/* Dotted pattern background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 -z-5"></div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative">
        <motion.div
          ref={headingRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center justify-center px-4 py-1.5 mb-4 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
            Why Choose Us
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-500 mb-6">
            Enterprise Features, Simplified
          </h2>
          
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Our platform offers enterprise-level security and performance with a user-friendly interface.
            Experience the perfect balance of power and simplicity.
          </p>
          
          <motion.div
            initial={{ width: 0 }}
            animate={headingInView ? { width: "8rem" } : { width: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-1.5 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-8 rounded-full"
          />
        </motion.div>
        
        {/* 3D Tilted UI with perspective effect */}
        <div className="relative mb-16 hidden lg:block">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
            transition={{ duration: 1, delay: 0.4 }}
            style={{ perspective: 1000 }}
          >
            <motion.div
              whileHover={{ rotateX: -5, rotateY: 5, y: -10 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-4xl mx-auto bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-3 border border-green-100/50"
            >
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                <div className="flex mb-6 border-b border-gray-100 pb-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center text-white shadow-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <div className="text-xl font-semibold text-green-700">EMSI-Share Dashboard</div>
                    <div className="text-sm text-gray-500">Secure File Management</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 grid grid-cols-2 gap-4">
                    <div className="h-32 rounded-lg bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <span className="ml-2 text-gray-700 font-medium">Documents</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-gray-800">128</span>
                        <span className="text-green-600 font-medium text-sm flex items-center">
                          +23%
                          <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        </span>
                      </div>
                    </div>
                    <div className="h-32 rounded-lg bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-emerald-100 rounded-md flex items-center justify-center">
                          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                          </svg>
                        </div>
                        <span className="ml-2 text-gray-700 font-medium">Shared Files</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-gray-800">64</span>
                        <span className="text-emerald-600 font-medium text-sm flex items-center">
                          +12%
                          <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        </span>
                      </div>
                    </div>
                    <div className="h-32 rounded-lg bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                        <span className="ml-2 text-gray-700 font-medium">Team Access</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-gray-800">12</span>
                        <span className="text-green-600 font-medium text-sm flex items-center">
                          +3
                          <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        </span>
                      </div>
                    </div>
                    <div className="h-32 rounded-lg bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-emerald-100 rounded-md flex items-center justify-center">
                          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="ml-2 text-gray-700 font-medium">Analytics</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-gray-800">8.2GB</span>
                        <span className="text-gray-500 font-medium text-sm">Usage</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-white shadow-sm border border-gray-100 p-4 flex flex-col">
                    <div className="text-gray-700 font-medium mb-3">Recent Activity</div>
                    <div className="space-y-3 flex-grow text-sm">
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold mr-2">A</div>
                        <div>
                          <span className="text-gray-800">Alex</span>
                          <span className="text-gray-500"> uploaded a new file</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold mr-2">S</div>
                        <div>
                          <span className="text-gray-800">Sarah</span>
                          <span className="text-gray-500"> commented on your file</span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold mr-2">M</div>
                        <div>
                          <span className="text-gray-800">Mike</span>
                          <span className="text-gray-500"> shared a folder with you</span>
                        </div>
                      </div>
                    </div>
                    <button className="text-sm text-green-600 hover:text-green-700 mt-2">View all activity</button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features; 