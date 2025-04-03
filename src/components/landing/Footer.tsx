"use client";

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

const Footer = () => {
  // Custom green color
  const customGreen = "#049434";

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

  // Contact information
  const contactInfo = [
    { 
      name: 'LinkedIn',
      url: 'https://ma.linkedin.com/in/abdellah-raissouni-1419432a8',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 8C17.5913 8 19.1174 8.63214 20.2426 9.75736C21.3679 10.8826 22 12.4087 22 14V21H18V14C18 13.4696 17.7893 12.9609 17.4142 12.5858C17.0391 12.2107 16.5304 12 16 12C15.4696 12 14.9609 12.2107 14.5858 12.5858C14.2107 12.9609 14 13.4696 14 14V21H10V14C10 12.4087 10.6321 10.8826 11.7574 9.75736C12.8826 8.63214 14.4087 8 16 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M6 9H2V21H6V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M4 6C5.10457 6 6 5.10457 6 4C6 2.89543 5.10457 2 4 2C2.89543 2 2 2.89543 2 4C2 5.10457 2.89543 6 4 6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      name: 'GitHub',
      url: 'https://github.com/AbdellahRAISSOUNI',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 22V18.13C16.0375 17.6532 15.9731 17.1738 15.811 16.7238C15.6489 16.2738 15.3929 15.8634 15.06 15.52C18.2 15.17 21.5 13.98 21.5 8.52C21.4997 7.12383 20.9627 5.7812 20 4.77C20.4559 3.54851 20.4236 2.19835 19.91 0.999999C19.91 0.999999 18.73 0.649999 16 2.48C13.708 1.85882 11.292 1.85882 9 2.48C6.27 0.649999 5.09 0.999999 5.09 0.999999C4.57638 2.19835 4.54414 3.54851 5 4.77C4.03013 5.7887 3.49252 7.14346 3.5 8.55C3.5 13.97 6.8 15.16 9.94 15.55C9.611 15.89 9.35726 16.2954 9.19531 16.7399C9.03335 17.1844 8.96681 17.6581 9 18.13V22M9 19C4.49 20.43 4.5 16.5 3 16L9 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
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
              <div className="w-10 h-10 relative mr-2">
                <Image 
                  src="/Emsi-share.png" 
                  alt="EMSI-Share Logo" 
                  fill
                  className="object-contain"
                />
              </div>
              <span className="text-xl font-bold text-gray-800">EMSI-Share</span>
            </motion.div>
            
            <motion.p variants={childAnimation} className="text-gray-600 mb-6">
              Secure, fast, and intuitive file sharing for individuals and enterprises. Join thousands of satisfied users who trust us with their data.
            </motion.p>
            
            <motion.div variants={childAnimation}>
              <h3 className="text-gray-800 font-medium mb-3">CONTACT ME</h3>
              <div className="flex flex-col space-y-3">
                {contactInfo.map((contact, index) => (
                  <a 
                    key={index} 
                    href={contact.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center space-x-2 text-gray-600 hover:text-green-600 transition-colors"
                  >
                    <span className="text-gray-400 hover:text-green-500 transition-colors">{contact.icon}</span>
                    <span>{contact.name}</span>
                  </a>
                ))}
              </div>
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

        {/* Made by and Copyright */}
        <motion.div 
          initial="hidden" 
          whileInView="visible" 
          viewport={{ once: true, margin: "-50px" }}
          variants={footerAnimation}
          className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center"
        >
          <motion.div variants={childAnimation} className="mb-4 md:mb-0">
            <a 
              href="https://ma.linkedin.com/in/abdellah-raissouni-1419432a8" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group relative inline-flex items-center"
            >
              <span className="text-gray-600 group-hover:text-green-600 transition-colors duration-300">
                Made by <span className="font-medium">Abdellah Raissouni</span>
              </span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 group-hover:w-full transition-all duration-300 ease-in-out"></span>
            </a>
          </motion.div>
          
          <motion.div variants={childAnimation} className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} EMSI-Share. All rights reserved.
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer; 