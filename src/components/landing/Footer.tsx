"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  
  // Custom green color
  const customGreen = "#049434";

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (email) {
      // Simulate API call
      setTimeout(() => {
        setSubscribed(true);
        setEmail('');
        
        // Reset state after showing success message
        setTimeout(() => {
          setSubscribed(false);
        }, 3000);
      }, 500);
    }
  };

  const footerAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const childAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const products = [
    { name: "Features", href: "/features" },
    { name: "Pricing", href: "/pricing" },
    { name: "Security", href: "/security" },
    { name: "Roadmap", href: "/roadmap" },
    { name: "Enterprise", href: "/enterprise" },
  ];

  const resources = [
    { name: "Documentation", href: "/docs" },
    { name: "Tutorials", href: "/tutorials" },
    { name: "Blog", href: "/blog" },
    { name: "API Reference", href: "/api" },
    { name: "Support Center", href: "/support" },
  ];

  const company = [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Press", href: "/press" },
    { name: "Contact", href: "/contact" },
    { name: "Partners", href: "/partners" },
  ];

  const legal = [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
    { name: "GDPR", href: "/gdpr" },
    { name: "Admin Login", href: "/admin", highlight: true },
  ];

  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Logo and description */}
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true, margin: "-50px" }}
            variants={footerAnimation}
            className="lg:col-span-2"
          >
            <motion.div variants={childAnimation} className="flex items-center mb-4">
              <div className="w-10 h-10 rounded-md flex items-center justify-center mr-2" 
                   style={{ backgroundColor: customGreen }}>
                <span className="text-white font-bold text-xl">ES</span>
              </div>
              <span className="text-xl font-bold text-gray-800">EMSI-Share</span>
            </motion.div>
            
            <motion.p variants={childAnimation} className="text-gray-600 mb-6">
              Secure, fast, and intuitive file sharing for individuals and enterprises. Join thousands of satisfied users who trust us with their data.
            </motion.p>
            
            <motion.div variants={childAnimation}>
              <h3 className="text-gray-800 font-medium mb-3">SUBSCRIBE TO OUR NEWSLETTER</h3>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <div className="relative flex-grow">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-opacity-50 focus:ring-green-500"
                    required
                  />
                  {subscribed && (
                    <div className="absolute top-full left-0 mt-1 text-sm font-medium" style={{ color: customGreen }}>
                      Thanks for subscribing!
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-white font-medium rounded-lg transition-all duration-200"
                  style={{ backgroundColor: customGreen }}
                >
                  Subscribe
                </button>
              </form>
            </motion.div>
          </motion.div>

          {/* Navigation Links */}
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true, margin: "-50px" }}
            variants={footerAnimation}
            className="space-y-6 md:space-y-0 md:grid md:grid-cols-4 lg:col-span-4 gap-8"
          >
            {/* Product */}
            <div>
              <motion.h3 variants={childAnimation} className="text-gray-400 font-medium mb-3 uppercase text-sm tracking-wider">
                PRODUCT
              </motion.h3>
              <motion.ul variants={childAnimation} className="space-y-2">
                {products.map((item, index) => (
                  <li key={index}>
                    <Link href={item.href} className="text-gray-600 hover:text-gray-900 transition-colors">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Resources */}
            <div>
              <motion.h3 variants={childAnimation} className="text-gray-400 font-medium mb-3 uppercase text-sm tracking-wider">
                RESOURCES
              </motion.h3>
              <motion.ul variants={childAnimation} className="space-y-2">
                {resources.map((item, index) => (
                  <li key={index}>
                    <Link href={item.href} className="text-gray-600 hover:text-gray-900 transition-colors">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Company */}
            <div>
              <motion.h3 variants={childAnimation} className="text-gray-400 font-medium mb-3 uppercase text-sm tracking-wider">
                COMPANY
              </motion.h3>
              <motion.ul variants={childAnimation} className="space-y-2">
                {company.map((item, index) => (
                  <li key={index}>
                    <Link href={item.href} className="text-gray-600 hover:text-gray-900 transition-colors">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Legal */}
            <div>
              <motion.h3 variants={childAnimation} className="text-gray-400 font-medium mb-3 uppercase text-sm tracking-wider">
                LEGAL
              </motion.h3>
              <motion.ul variants={childAnimation} className="space-y-2">
                {legal.map((item, index) => (
                  <li key={index}>
                    <Link 
                      href={item.href} 
                      className={`text-gray-600 hover:text-gray-900 transition-colors ${item.highlight ? 'font-medium' : ''}`}
                      style={item.highlight ? { color: customGreen } : {}}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            </div>
          </motion.div>
        </div>

        {/* Social and Copyright */}
        <motion.div 
          initial="hidden" 
          whileInView="visible" 
          viewport={{ once: true, margin: "-50px" }}
          variants={footerAnimation}
          className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center"
        >
          <motion.div variants={childAnimation} className="flex space-x-6 mb-4 md:mb-0">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-500">
              <span className="sr-only">Twitter</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-500">
              <span className="sr-only">LinkedIn</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-500">
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-500">
              <span className="sr-only">Instagram</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
              </svg>
            </a>
          </motion.div>
          
          <motion.div variants={childAnimation} className="flex items-center space-x-2">
            <p className="text-gray-500 text-sm">© 2024 EMSI-Share. All rights reserved.</p>
            <Link href="/admin" className="text-sm font-medium" style={{ color: customGreen }}>
              Admin
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer; 