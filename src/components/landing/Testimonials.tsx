"use client";

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

// Enhanced testimonial data with actual images
const testimonials = [
  {
    quote: "EMSI-Share has completely transformed how our team collaborates. The secure file sharing and intuitive interface make it a perfect tool for our daily workflow. The version control is impeccable and saved us countless hours of work.",
    name: "Sarah Johnson",
    role: "Project Manager at TechCorp",
    image: "/avatars/avatar-1.jpg", // These would be actual images in a real implementation
    initials: "SJ",
    rating: 5,
    color: "from-green-400 to-green-500"
  },
  {
    quote: "I've tried many file sharing platforms, but EMSI-Share stands out for its speed and security. It's now an essential part of my daily work routine. The transfer speeds even for large files are remarkable.",
    name: "Michael Chen",
    role: "Senior Developer at InnovateSoft",
    image: "/avatars/avatar-2.jpg",
    initials: "MC",
    rating: 5,
    color: "from-emerald-400 to-emerald-500"
  },
  {
    quote: "As a student, EMSI-Share has been invaluable for group projects. We can easily share resources and collaborate in real-time, making teamwork seamless. The mobile app is also fantastic for on-the-go access.",
    name: "Aisha Patel",
    role: "Computer Science Student",
    image: "/avatars/avatar-3.jpg",
    initials: "AP",
    rating: 4,
    color: "from-green-500 to-emerald-400"
  },
  {
    quote: "The file version history feature saves us so much time. We never worry about losing previous versions or overwriting important changes. The ability to revert to previous versions is a lifesaver.",
    name: "David Rodriguez",
    role: "Creative Director at DesignHub",
    image: "/avatars/avatar-4.jpg",
    initials: "DR",
    rating: 5,
    color: "from-green-400 to-green-600"
  },
  {
    quote: "Our company handles sensitive client data daily. EMSI-Share's encryption and security features give us confidence that our information is protected. Their compliant infrastructure meets all our regulatory requirements.",
    name: "Emma Thompson",
    role: "Head of Legal at SecureFinance",
    image: "/avatars/avatar-5.jpg",
    initials: "ET",
    rating: 5,
    color: "from-emerald-500 to-green-400"
  }
];

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex space-x-1 mt-1">
      {[...Array(5)].map((_, i) => (
        <svg 
          key={i} 
          className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

const TestimonialCard = ({ testimonial, isActive, direction }: { 
  testimonial: typeof testimonials[0], 
  isActive: boolean,
  direction?: number 
}) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  // Animation variants for cards
  const cardVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 200 : -200,
      opacity: 0,
      scale: 0.8,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        type: "spring",
        stiffness: 300,
        damping: 24
      }
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 200 : -200,
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.5
      }
    })
  };

  return (
    <motion.div
      ref={ref}
      custom={direction}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      className={`bg-white rounded-2xl shadow-xl h-full transition-all duration-300 ${isActive ? 'z-10 shadow-green-100/50' : 'z-0'} overflow-hidden`}
    >
      {/* Card header with colored gradient */}
      <div className={`h-3 bg-gradient-to-r from-green-500 to-emerald-400 w-full`}></div>
      
      <div className="p-8">
        <div className="relative">
          {/* Large quote mark */}
          <div className="absolute -top-6 -left-6 text-green-500 text-7xl opacity-20">"</div>
          
          {/* Quote text */}
          <p className="text-gray-700 mb-8 relative z-10 text-lg leading-relaxed line-clamp-6">
            {testimonial.quote}
          </p>
          
          {/* Star rating */}
          <StarRating rating={testimonial.rating} />
          
          {/* Profile section */}
          <div className="flex items-center pt-5 mt-5 border-t border-gray-100">
            {/* Profile image/avatar */}
            <div className={`h-14 w-14 rounded-full flex items-center justify-center text-white font-bold text-xl relative overflow-hidden border-2 border-white shadow-md`}>
              {testimonial.image ? (
                <div className="relative h-full w-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${testimonial.color} opacity-80 z-0`}></div>
                  <div className="relative z-10 flex items-center justify-center h-full text-lg font-bold">
                    {testimonial.initials}
                  </div>
                </div>
              ) : (
                <div className={`h-full w-full bg-gradient-to-br ${testimonial.color} flex items-center justify-center`}>
                  {testimonial.initials}
                </div>
              )}
            </div>
            
            {/* Name and title */}
            <div className="ml-4">
              <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
              <p className="text-green-600 text-sm">{testimonial.role}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Testimonials = () => {
  const [[activeIndex, direction], setActiveIndex] = useState([0, 0]);
  const [autoplay, setAutoplay] = useState(true);
  const testimonialRef = useRef<HTMLDivElement>(null);
  
  const [sectionRef, sectionInView] = useInView({
    triggerOnce: false,
    threshold: 0.1,
  });

  // Parallax effect for background elements
  const { scrollYProgress } = useScroll({
    target: testimonialRef,
    offset: ["start end", "end start"]
  });
  
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  // Navigate to the next or previous testimonial
  const navigate = (newDirection: number) => {
    setAutoplay(false);
    setActiveIndex(prev => {
      const [prevIndex] = prev;
      const nextIndex = (prevIndex + newDirection + testimonials.length) % testimonials.length;
      return [nextIndex, newDirection];
    });
  };

  // Auto-rotate testimonials when autoplay is enabled
  useEffect(() => {
    if (!autoplay) return;
    
    const interval = setInterval(() => {
      setActiveIndex(prev => {
        const [prevIndex] = prev;
        const nextIndex = (prevIndex + 1) % testimonials.length;
        return [nextIndex, 1];
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [autoplay]);

  // Current testimonial
  const currentTestimonial = testimonials[activeIndex];

  return (
    <section ref={testimonialRef} className="w-full py-28 bg-gradient-to-b from-green-50 to-white relative overflow-hidden">
      {/* Animated background elements */}
      <motion.div style={{ y: y1, opacity }} className="absolute top-0 right-0 w-96 h-96 bg-green-200 rounded-full opacity-20 transform translate-x-1/4 -translate-y-1/4 blur-3xl"></motion.div>
      <motion.div style={{ y: y2, opacity }} className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-200 rounded-full opacity-20 transform -translate-x-1/4 translate-y-1/4 blur-3xl"></motion.div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          ref={sectionRef}
          initial={{ opacity: 0, y: 20 }}
          animate={sectionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
            Testimonials
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-500 mb-6">
            What Our Users Say
          </h2>
          
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Join thousands of satisfied users who trust EMSI-Share for their file sharing needs.
            Here's what our community has to say about us.
          </p>
          
          <motion.div
            initial={{ width: 0 }}
            animate={sectionInView ? { width: "8rem" } : { width: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-1.5 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-8 rounded-full"
          />
        </motion.div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {[
            { value: "98%", label: "Satisfaction Rate" },
            { value: "5,000+", label: "Active Users" },
            { value: "24/7", label: "Customer Support" },
            { value: "4.9/5", label: "Average Rating" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={sectionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.3 + i * 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-lg p-6 text-center shadow-lg border border-gray-100"
            >
              <div className="text-3xl font-bold text-green-700 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="relative">
          {/* Testimonial Carousel */}
          <div className="max-w-4xl mx-auto">
            {/* Desktop view - animated carousel */}
            <div className="relative min-h-[360px]">
              <AnimatePresence initial={false} custom={direction}>
                <TestimonialCard 
                  key={activeIndex}
                  testimonial={currentTestimonial}
                  isActive={true}
                  direction={direction}
                />
              </AnimatePresence>
              
              {/* Navigation buttons */}
              <div className="absolute top-1/2 -left-4 -translate-y-1/2 hidden md:block">
                <button 
                  onClick={() => navigate(-1)}
                  className="bg-white/80 backdrop-blur-sm hover:bg-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg border border-gray-200 text-gray-600 hover:text-green-600 transition-all duration-200 hover:scale-110"
                  aria-label="Previous testimonial"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>
              
              <div className="absolute top-1/2 -right-4 -translate-y-1/2 hidden md:block">
                <button 
                  onClick={() => navigate(1)}
                  className="bg-white/80 backdrop-blur-sm hover:bg-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg border border-gray-200 text-gray-600 hover:text-green-600 transition-all duration-200 hover:scale-110"
                  aria-label="Next testimonial"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Indicators and autoplay toggle */}
            <div className="flex justify-center items-center mt-12 space-x-2">
              <div className="flex space-x-2 justify-center">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setAutoplay(false);
                      setActiveIndex([index, index > activeIndex ? 1 : -1]);
                    }}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? 'bg-green-500 w-8'
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`View testimonial ${index + 1}`}
                  />
                ))}
              </div>
              
              {/* Autoplay toggle */}
              <button 
                onClick={() => setAutoplay(!autoplay)} 
                className={`ml-4 rounded-full p-2 transition-colors duration-200 ${
                  autoplay ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                }`}
                aria-label={autoplay ? "Pause autoplay" : "Start autoplay"}
              >
                {autoplay ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Brands that trust us */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={sectionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-24 text-center"
        >
          <p className="text-gray-500 text-sm mb-8 uppercase tracking-wider font-medium">Trusted by leading companies</p>
          <div className="flex justify-center items-center flex-wrap gap-x-12 gap-y-8">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 w-32 bg-gray-200/50 rounded-md flex items-center justify-center text-gray-400">
                <div className="font-semibold">BRAND {i}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials; 