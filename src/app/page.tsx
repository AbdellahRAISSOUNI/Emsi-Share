"use client";

import Layout from '@/components/Layout';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';

// Client component for animations
const AnimatedHeroBackground = () => {
  useEffect(() => {
    // Create grid of dots
    const createDots = () => {
      const grid = document.getElementById('grid-bg');
      if (!grid) return;

      grid.innerHTML = '';
      const width = grid.offsetWidth;
      const height = grid.offsetHeight;
      
      const dotSize = 2;
      const gap = 30;
      const cols = Math.floor(width / gap);
      const rows = Math.floor(height / gap);
      
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const dot = document.createElement('div');
          dot.className = 'absolute w-1 h-1 rounded-full bg-green-200 opacity-50 animate-pulse';
          dot.style.top = `${i * gap}px`;
          dot.style.left = `${j * gap}px`;
          dot.style.animationDelay = `${(i + j) * 0.1}s`;
          grid.appendChild(dot);
        }
      }
    };
    
    createDots();
    window.addEventListener('resize', createDots);
    
    return () => window.removeEventListener('resize', createDots);
  }, []);
  
  return (
    <div id="grid-bg" className="absolute inset-0 overflow-hidden pointer-events-none" />
  );
};

// Component for scroll animations
const ScrollAnimations = () => {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(element => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);
  
  return null;
};

// Landing page component
export default function Home() {
  return (
    <Layout>
      {/* Add scroll animation handler */}
      <ScrollAnimations />
      
      {/* Hero Section with animated background */}
      <div className="relative overflow-hidden min-h-screen flex items-center justify-center pt-20">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/90 via-white/80 to-green-50/90 backdrop-blur-sm z-0" />
        
        {/* Animated grid layout will be generated with JS */}
        <AnimatedHeroBackground />
        
        {/* Floating circles */}
        <div className="absolute top-1/4 right-[5%] w-72 h-72 bg-green-400 rounded-full opacity-10 animate-float-slow z-0"></div>
        <div className="absolute bottom-[10%] left-[5%] w-60 h-60 bg-green-200 rounded-full opacity-20 animate-float z-0"></div>
        <div className="absolute top-[30%] left-1/4 w-40 h-40 bg-green-300 rounded-full opacity-15 animate-float-reverse z-0"></div>
        
        {/* Glowing effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-green-400 to-green-500 rounded-full opacity-10 blur-3xl z-0" />
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-gradient-to-r from-blue-300 to-green-400 rounded-full opacity-10 blur-3xl z-0" />
        
        <div className="relative z-10 w-full px-6">
          <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-green-800 via-green-600 to-green-500 leading-tight animate-fade-in">
              Share Files <span className="relative inline-block">
                Effortlessly
                <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-green-300 rounded-full transform animate-width-grow"></span>
              </span>
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-700 max-w-3xl animate-fade-in-delayed">
              A modern and secure platform for sharing your files with colleagues and friends.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 mb-8 animate-fade-in-delayed-2">
              <Link 
                href="/auth" 
                className="group bg-gradient-to-r from-green-600 via-green-500 to-emerald-500 text-white font-semibold py-5 px-10 rounded-xl transition-all duration-300 text-lg shadow-lg hover:shadow-green-200/50 hover:translate-y-[-4px] hover:scale-105 flex items-center justify-center overflow-hidden relative"
              >
                <span className="relative z-10">Get Started</span>
                <span className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 relative z-10 group-hover:translate-x-1 transition-transform duration-300" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Link>
              <Link 
                href="/about" 
                className="group bg-white text-green-600 border-2 border-green-500 font-medium py-5 px-10 rounded-xl transition-all duration-300 text-lg shadow-sm hover:shadow-md hover:bg-green-50 flex items-center justify-center relative overflow-hidden"
              >
                <span className="relative z-10">Learn More</span>
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
              </Link>
            </div>
            
            {/* Scroll down indicator */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Section with hover effects */}
      <div className="w-full py-24 bg-gradient-to-b from-white to-green-50">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-500 mb-6">Why Choose EMSI-Share?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform offers everything you need for secure and efficient file sharing
            </p>
            <div className="w-32 h-1.5 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-8 rounded-full"></div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10 px-4">
            <div className="group bg-white p-10 rounded-2xl shadow-xl border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:shadow-green-100/50 hover:border-green-200 hover:-translate-y-2 animate-on-scroll">
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">Secure Storage</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Your files are encrypted and securely stored using industry-standard protocols for maximum protection.</p>
            </div>
            
            <div className="group bg-white p-10 rounded-2xl shadow-xl border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:shadow-green-100/50 hover:border-green-200 hover:-translate-y-2 animate-on-scroll" style={{animationDelay: "0.1s"}}>
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">Lightning Fast</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Experience quick uploads and downloads for all file types and sizes with our optimized infrastructure.</p>
            </div>
            
            <div className="group bg-white p-10 rounded-2xl shadow-xl border border-gray-100 transition-all duration-500 hover:shadow-2xl hover:shadow-green-100/50 hover:border-green-200 hover:-translate-y-2 animate-on-scroll" style={{animationDelay: "0.2s"}}>
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">User-Friendly</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Intuitive and easy-to-use interface designed to make file sharing and management simple for everyone.</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Testimonials Section */}
      <div className="w-full py-24 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-500 mb-6">What Our Users Say</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join thousands of satisfied users who trust EMSI-Share
            </p>
            <div className="w-32 h-1.5 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-8 rounded-full"></div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-lg animate-on-scroll relative">
              <div className="absolute -top-5 -left-5 text-green-500 text-7xl opacity-20">"</div>
              <p className="text-gray-700 mb-6 relative z-10">EMSI-Share has completely transformed how our team collaborates. The secure file sharing and intuitive interface make it a perfect tool for our daily workflow.</p>
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center text-white font-bold text-xl">S</div>
                <div className="ml-4">
                  <h4 className="font-bold text-gray-900">Sarah Johnson</h4>
                  <p className="text-green-600">Project Manager</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg animate-on-scroll relative" style={{animationDelay: "0.1s"}}>
              <div className="absolute -top-5 -left-5 text-green-500 text-7xl opacity-20">"</div>
              <p className="text-gray-700 mb-6 relative z-10">I've tried many file sharing platforms, but EMSI-Share stands out for its speed and security. It's now an essential part of my daily work routine.</p>
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center text-white font-bold text-xl">M</div>
                <div className="ml-4">
                  <h4 className="font-bold text-gray-900">Michael Chen</h4>
                  <p className="text-green-600">Software Developer</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg animate-on-scroll relative" style={{animationDelay: "0.2s"}}>
              <div className="absolute -top-5 -left-5 text-green-500 text-7xl opacity-20">"</div>
              <p className="text-gray-700 mb-6 relative z-10">As a student, EMSI-Share has been invaluable for group projects. We can easily share resources and collaborate in real-time, making teamwork seamless.</p>
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center text-white font-bold text-xl">A</div>
                <div className="ml-4">
                  <h4 className="font-bold text-gray-900">Aisha Patel</h4>
                  <p className="text-green-600">Student</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* CTA Section with glass effect */}
      <div className="w-full py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600/10 to-emerald-500/10 z-0"></div>
        <div className="absolute right-0 top-0 w-96 h-96 bg-green-300 rounded-full opacity-20 transform translate-x-1/3 -translate-y-1/3 blur-3xl"></div>
        <div className="absolute left-0 bottom-0 w-96 h-96 bg-emerald-400 rounded-full opacity-20 transform -translate-x-1/3 translate-y-1/3 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
          <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl overflow-hidden animate-on-scroll">
            <div className="p-12 md:p-16">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="mb-8 md:mb-0 md:mr-8">
                  <h2 className="text-3xl font-bold text-green-800 mb-4">Ready to streamline your file sharing?</h2>
                  <p className="text-xl text-gray-700 max-w-2xl">Join thousands of users who trust EMSI-Share with their files. Get started today and experience the difference.</p>
                </div>
                <div className="flex-shrink-0">
                  <Link
                    href="/auth/register"
                    className="group inline-block bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white font-medium py-4 px-10 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl relative overflow-hidden text-lg"
                  >
                    <span className="relative z-10">Create Free Account</span>
                    <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* How It Works Section with animated steps */}
      <div className="w-full py-24 bg-gradient-to-b from-white to-green-50">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-500 mb-6">How EMSI-Share Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our simple three-step process makes file sharing effortless
            </p>
            <div className="w-32 h-1.5 bg-gradient-to-r from-green-500 to-emerald-300 mx-auto mt-8 rounded-full"></div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-14 justify-center px-4">
            <div className="flex flex-col items-center text-center max-w-xs group animate-on-scroll">
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-24 h-24 rounded-full flex items-center justify-center mb-8 relative shadow-md group-hover:shadow-green-200/50 transition-all duration-300 group-hover:scale-110">
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-500 group-hover:from-green-500 group-hover:to-emerald-400 transition-colors duration-300">1</span>
                <div className="absolute w-40 h-0.5 bg-gradient-to-r from-green-300 to-green-200 top-1/2 -right-40 transform -translate-y-1/2 hidden md:block"></div>
                <div className="absolute -inset-1 bg-green-300 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">Upload</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Quickly upload your files to our secure cloud storage with just a few clicks</p>
            </div>
            
            <div className="flex flex-col items-center text-center max-w-xs group animate-on-scroll" style={{animationDelay: "0.1s"}}>
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-24 h-24 rounded-full flex items-center justify-center mb-8 relative shadow-md group-hover:shadow-green-200/50 transition-all duration-300 group-hover:scale-110">
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-500 group-hover:from-green-500 group-hover:to-emerald-400 transition-colors duration-300">2</span>
                <div className="absolute w-40 h-0.5 bg-gradient-to-r from-green-300 to-green-200 top-1/2 -right-40 transform -translate-y-1/2 hidden md:block"></div>
                <div className="absolute -inset-1 bg-green-300 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">Share</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Generate secure links or invite specific people to access your shared files</p>
            </div>
            
            <div className="flex flex-col items-center text-center max-w-xs group animate-on-scroll" style={{animationDelay: "0.2s"}}>
              <div className="bg-gradient-to-br from-green-100 to-green-50 w-24 h-24 rounded-full flex items-center justify-center mb-8 relative shadow-md group-hover:shadow-green-200/50 transition-all duration-300 group-hover:scale-110">
                <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-500 group-hover:from-green-500 group-hover:to-emerald-400 transition-colors duration-300">3</span>
                <div className="absolute -inset-1 bg-green-300 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </div>
              <h3 className="font-bold text-2xl mb-4 text-gray-800 group-hover:text-green-600 transition-colors duration-300">Collaborate</h3>
              <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300 text-lg">Work together efficiently with real-time access to shared files and resources</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Stats Section */}
      <div className="w-full py-24 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-green-100">
            <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
              <div className="p-12 text-center group animate-on-scroll">
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 mb-3 group-hover:scale-110 transition-transform duration-300">10,000+</div>
                <div className="text-xl text-gray-600">Files Shared</div>
              </div>
              <div className="p-12 text-center group animate-on-scroll" style={{animationDelay: "0.1s"}}>
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 mb-3 group-hover:scale-110 transition-transform duration-300">5,000+</div>
                <div className="text-xl text-gray-600">Happy Users</div>
              </div>
              <div className="p-12 text-center group animate-on-scroll" style={{animationDelay: "0.2s"}}>
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 mb-3 group-hover:scale-110 transition-transform duration-300">99.9%</div>
                <div className="text-xl text-gray-600">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
