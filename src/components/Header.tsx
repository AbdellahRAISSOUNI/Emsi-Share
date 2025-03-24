"use client";

import Link from 'next/link';
import Logo from './Logo';
import { useState, useEffect } from 'react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle scroll event to change header appearance
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/90 backdrop-blur-md shadow-md text-gray-800 py-3' 
        : 'bg-gradient-to-r from-green-600 to-green-500 text-white py-5'
    }`}>
      <div className="w-full px-6 md:px-12 flex justify-between items-center">
        <Logo size="md" withText={true} />
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center">
          <nav className="mr-8">
            <ul className="flex space-x-8">
              <li>
                <Link 
                  href="/" 
                  className={`font-medium text-lg relative group ${
                    scrolled ? 'text-gray-700 hover:text-green-600' : 'text-white hover:text-white'
                  }`}
                >
                  Home
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 transform scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${
                    scrolled ? 'bg-green-500' : 'bg-white'
                  }`}></span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/dashboard" 
                  className={`font-medium text-lg relative group ${
                    scrolled ? 'text-gray-700 hover:text-green-600' : 'text-white hover:text-white'
                  }`}
                >
                  Dashboard
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 transform scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${
                    scrolled ? 'bg-green-500' : 'bg-white'
                  }`}></span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/about" 
                  className={`font-medium text-lg relative group ${
                    scrolled ? 'text-gray-700 hover:text-green-600' : 'text-white hover:text-white'
                  }`}
                >
                  About
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 transform scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${
                    scrolled ? 'bg-green-500' : 'bg-white'
                  }`}></span>
                </Link>
              </li>
            </ul>
          </nav>
          <Link
            href="/auth"
            className={`
              group relative overflow-hidden px-6 py-3 rounded-lg font-semibold transition-all duration-300
              ${scrolled 
                ? 'bg-gradient-to-r from-green-600 to-green-500 text-white hover:shadow-lg hover:shadow-green-200/50' 
                : 'bg-white text-green-600 hover:shadow-lg hover:shadow-green-900/20'
              }
            `}
          >
            <span className="relative z-10">Login / Register</span>
            <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
          </Link>
        </div>

        {/* Mobile Navigation Toggle */}
        <button 
          className="md:hidden text-2xl"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden bg-white shadow-lg text-gray-800 overflow-hidden transition-all duration-300 ${
        mobileMenuOpen ? 'max-h-60 py-4' : 'max-h-0'
      }`}>
        <nav className="px-6">
          <ul className="flex flex-col space-y-4">
            <li>
              <Link 
                href="/" 
                className="block font-medium text-gray-700 hover:text-green-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
            </li>
            <li>
              <Link 
                href="/dashboard" 
                className="block font-medium text-gray-700 hover:text-green-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link 
                href="/about" 
                className="block font-medium text-gray-700 hover:text-green-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
            </li>
            <li className="pt-2">
              <Link
                href="/auth"
                className="block w-full bg-gradient-to-r from-green-600 to-green-500 text-white font-semibold px-4 py-2 rounded-lg text-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login / Register
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
} 