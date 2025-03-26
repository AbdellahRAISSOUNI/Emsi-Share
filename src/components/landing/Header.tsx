"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef(null);

  // Updated navigation links to match the page sections
  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Features', href: '#features' },
    { name: 'About', href: '#about-me' },
    { name: 'Get Started', href: '#cta' },
  ];

  // Check scroll position to change header style
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle smooth scrolling for anchor links
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Only apply to anchor links that start with #
    if (href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);
      
      if (targetElement) {
        // Close mobile menu if open
        if (isMobileMenuOpen) {
          setIsMobileMenuOpen(false);
        }
        
        // Scroll to the element
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        
        // Update URL without reload
        window.history.pushState({}, '', href);
      }
    }
  };

  // Variants for animations
  const mobileMenuVariants = {
    closed: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        staggerChildren: 0.05,
        staggerDirection: -1,
        when: "afterChildren",
      },
    },
    open: {
      opacity: 1,
      height: 'auto',
      transition: {
        duration: 0.4,
        staggerChildren: 0.07,
        delayChildren: 0.1,
        when: "beforeChildren",
      },
    },
  };

  const itemVariants = {
    closed: { opacity: 0, y: -10 },
    open: { opacity: 1, y: 0 },
  };

  const logoVariants = {
    normal: { scale: 1 },
    hover: { 
      scale: 1.05,
      transition: { 
        duration: 0.2,
        yoyo: Infinity,
        repeatType: "mirror" as const,
        repeat: 1
      } 
    },
  };

  return (
    <header 
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 font-sans ${
        isScrolled 
          ? 'py-3 bg-white/90 backdrop-blur-lg shadow-md'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div 
            className="flex-shrink-0"
            initial="normal"
            whileHover="hover"
            variants={logoVariants}
          >
            <a 
              href="#home"
              onClick={(e) => handleAnchorClick(e, '#home')}
              className="flex items-center"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-400 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 18.5V13.5M17 18.5V13.5M3 5.5H21M4 5.5V18.5C4 19.0304 4.21071 19.5391 4.58579 19.9142C4.96086 20.2893 5.46957 20.5 6 20.5H18C18.5304 20.5 19.0391 20.2893 19.4142 19.9142C19.7893 19.5391 20 19.0304 20 18.5V5.5M8 5.5V3.5C8 2.96957 8.21071 2.46086 8.58579 2.08579C8.96086 1.71071 9.46957 1.5 10 1.5H14C14.5304 1.5 15.0391 1.71071 15.4142 2.08579C15.7893 2.46086 16 2.96957 16 3.5V5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="ml-3">
                <span className={`font-bold text-xl ${isScrolled ? 'text-gray-900' : 'text-white'} transition-colors duration-300 font-display tracking-tight`}>
                  EMSI-Share
                </span>
                <span className="block text-xs font-medium opacity-80 mt-[-2px] tracking-wide">
                  {isScrolled ? 'Secure File Sharing' : ''}
                </span>
              </div>
            </a>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <div className={`px-3 py-1.5 rounded-full transition-all duration-300 ${isScrolled ? 'bg-white shadow-sm border border-gray-100' : 'bg-white/10 backdrop-blur-sm'} flex items-center gap-1`}>
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                >
                  <a 
                    href={link.href}
                    onClick={(e) => handleAnchorClick(e, link.href)}
                    className={`px-4 py-1.5 rounded-full font-medium text-sm transition-colors duration-300 inline-block ${
                      isScrolled 
                        ? 'hover:bg-green-50 text-gray-700 hover:text-green-600' 
                        : 'hover:bg-white/20 text-white/90 hover:text-white'
                    }`}
                  >
                    {link.name}
                  </a>
                </motion.div>
              ))}
            </div>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/auth/login"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 ${
                isScrolled 
                  ? 'text-gray-700 hover:text-green-600' 
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Log in
            </Link>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative group"
            >
              <Link
                href="/auth/register"
                className={`bg-gradient-to-r from-green-600 to-emerald-500 text-white font-medium py-2 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 text-sm flex items-center gap-2 ${isScrolled ? '' : 'border border-white/20'}`}
              >
                <span>Get Started</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
              {/* Button glow effect */}
              <span className="absolute inset-0 rounded-lg bg-gradient-to-r from-green-400 to-emerald-300 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300 -z-10"></span>
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`w-10 h-10 flex flex-col items-center justify-center rounded-lg transition-colors ${
                isScrolled 
                  ? 'text-gray-800 hover:bg-gray-100' 
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <span className="sr-only">Toggle menu</span>
              {isMobileMenuOpen ? (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              ) : (
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={mobileMenuVariants}
            className="md:hidden mt-1 overflow-hidden glass-effect"
          >
            <div className="px-4 pt-4 pb-6 space-y-3">
              {navLinks.map((link) => (
                <motion.div
                  key={link.name}
                  variants={itemVariants}
                  whileTap={{ scale: 0.95 }}
                >
                  <a 
                    href={link.href}
                    onClick={(e) => handleAnchorClick(e, link.href)}
                    className="flex items-center px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-green-600 hover:bg-green-50/80 transition-colors duration-300"
                  >
                    {link.name}
                  </a>
                </motion.div>
              ))}
              
              <motion.div className="pt-3 border-t border-gray-100 mt-4 space-y-3">
                <motion.div variants={itemVariants}>
                  <Link
                    href="/auth/login"
                    className="flex items-center px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-green-600 hover:bg-green-50/80 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M15 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M19 12L13 12M13 12L16 9M13 12L16 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Log in
                  </Link>
                </motion.div>
                <motion.div variants={itemVariants}>
                  <Link
                    href="/auth/register"
                    className="flex items-center justify-between px-4 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 transition-colors duration-300 shadow-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Get Started
                    </div>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header; 