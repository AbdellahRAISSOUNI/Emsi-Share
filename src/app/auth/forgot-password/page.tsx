"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import Layout from "@/components/Layout";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { 
      when: "beforeChildren",
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

// Custom green color
const customGreen = "#049434";

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setIsLoading(true);

    try {
      // Use type assertion to bypass TypeScript checking
      const anySupabase = supabase as any;
      
      const { error } = await anySupabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) throw error;

      setSuccess(true);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* Custom Auth Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            {/* Logo Icon */}
            <motion.div 
              className="mr-3 bg-gradient-to-br from-green-500 to-green-600 rounded-full w-10 h-10 flex items-center justify-center shadow-md"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 22H18C20.2091 22 22 20.2091 22 18V8C22 5.79086 20.2091 4 18 4H13.2361C12.4785 4 11.786 3.56691 11.4472 2.87868L10.5528 1.12132C10.214 0.433094 9.52148 0 8.76393 0H4C1.79086 0 0 1.79086 0 4V18C0 20.2091 1.79086 22 4 22Z" />
              </svg>
            </motion.div>
            
            {/* Brand Name */}
            <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text"
               style={{ backgroundImage: `linear-gradient(to right, ${customGreen}, #06802e)` }}>
              EMSI-Share
            </h1>
            
            {/* Decorative Element */}
            <div className="ml-3 h-6 w-[1px] bg-gradient-to-b from-transparent via-green-300 to-transparent opacity-50"></div>
            <span className="ml-3 text-sm font-medium text-gray-500">Reset Password</span>
          </motion.div>
          
          {/* Back to login button */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link 
              href="/auth/login" 
              className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Login
            </Link>
          </motion.div>
        </div>
        
        {/* Decorative gradient line */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
      </header>

      <div className="relative min-h-[80vh] flex items-center justify-center py-16 px-4 mt-16 w-full max-w-full mx-auto">
        {/* Background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/90 via-white/80 to-green-50/90 -z-10" />
        
        {/* Decorative elements */}
        <div 
          className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-50 blur-[100px] -z-10 animate-pulse-slow"
          style={{ background: `radial-gradient(circle, ${customGreen}60 0%, ${customGreen}30 60%, transparent 100%)` }}
        ></div>
        <div 
          className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full opacity-45 blur-[100px] -z-10 animate-pulse-slow-reverse"
          style={{ background: `radial-gradient(circle, ${customGreen}50 0%, ${customGreen}25 70%, transparent 100%)` }}
        ></div>
        
        <motion.div 
          className="w-full max-w-md"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-green-100/50 relative">
            {/* Decorative corner accent */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-green-100/70 to-transparent rounded-bl-full -z-1"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-green-100/50 to-transparent rounded-tr-full -z-1"></div>
            
            <motion.div className="p-8 text-center relative bg-gradient-to-b from-green-50/80 to-transparent" variants={itemVariants}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-full opacity-30 blur-xl -z-1"></div>
              
              <div className="mx-auto bg-gradient-to-br from-green-500/30 to-green-600/20 rounded-2xl w-24 h-24 flex items-center justify-center mb-6 relative overflow-hidden shadow-lg shadow-green-200/50 border border-green-200/60 group-hover:scale-105 transition-transform duration-300">
                <div className="absolute inset-0 bg-gradient-to-br opacity-20"
                    style={{ background: `linear-gradient(135deg, transparent, ${customGreen}50)` }}></div>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-600 group-hover:text-green-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-green-500 mb-2">
                Reset Password
              </h2>
              <p className="text-gray-500 mt-2 text-center text-sm">Enter your email to receive a password reset link</p>
            </motion.div>

            <motion.div className="px-8 pb-8" variants={itemVariants}>
              {error && (
                <motion.div variants={itemVariants} className="mb-6 p-4 bg-red-50 rounded-xl border border-red-100">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {success ? (
                <motion.div variants={itemVariants} className="mb-6 p-4 bg-green-50 rounded-xl border border-green-100">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-green-600">
                        Password reset email sent! Please check your inbox.
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.form className="space-y-6" onSubmit={handleSubmit} variants={itemVariants}>
                  <div>
                    <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-green-500 transition-colors duration-300" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                      </div>
                      <input
                        id="email-address"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm transition-colors duration-200"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={{ borderColor: email ? `${customGreen}40` : '' }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-500 to-green-300 transform scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 rounded-b-xl"></div>
                    </div>
                  </div>

                  <div>
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                      style={{ 
                        backgroundImage: `linear-gradient(135deg, ${customGreen} 0%, #06802e 100%)`,
                        boxShadow: '0 4px 14px 0 rgba(4, 148, 52, 0.25)'
                      }}
                      whileHover={{ scale: 1.01, boxShadow: '0 6px 20px rgba(4, 148, 52, 0.35)' }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="absolute inset-0 w-full h-full">
                        <span className="absolute bottom-0 left-0 right-0 h-full bg-gradient-to-t from-black/10 to-transparent"></span>
                      </span>

                      <span className="relative flex items-center justify-center gap-2">
                        {isLoading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Sending...
                          </>
                        ) : (
                          <>
                            Send Reset Link
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-0 group-hover:w-5 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </>
                        )}
                      </span>
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-green-400 to-green-300 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out origin-left"></span>
                    </motion.button>
                  </div>
                </motion.form>
              )}
                            
              <motion.div className="mt-8 text-center" variants={itemVariants}>
                <p className="text-sm text-gray-600">
                  Remember your password?{' '}
                  <Link href="/auth/login" className="font-medium text-green-600 hover:text-green-700 transition-colors duration-200">
                    Sign in here
                  </Link>
                </p>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
} 