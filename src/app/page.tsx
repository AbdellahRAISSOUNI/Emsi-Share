import Layout from '@/components/Layout';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-b from-primary-50 to-white py-16 mb-16 rounded-3xl overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-primary-700 leading-tight">
              Share Files <span className="text-primary-600">Effortlessly</span>
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-700 max-w-2xl">
              A modern and secure platform for sharing your files with colleagues and friends.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Link 
                href="/auth" 
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-300 text-lg shadow-md hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center"
              >
                <span>Get Started</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Link>
              <Link 
                href="/about" 
                className="bg-white hover:bg-gray-50 text-primary-600 border-2 border-primary-600 font-medium py-4 px-8 rounded-lg transition-all duration-300 text-lg shadow-sm hover:shadow-md flex items-center justify-center"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
        
        {/* Abstract shapes for visual interest */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-100 rounded-full opacity-30 transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-200 rounded-full opacity-20 transform -translate-x-1/3 translate-y-1/3"></div>
      </div>
      
      {/* Features Section */}
      <div className="container mx-auto px-4 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Why Choose EMSI-Share?</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Our platform offers everything you need for secure and efficient file sharing
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:border-primary-200">
            <div className="bg-primary-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Secure Storage</h3>
            <p className="text-gray-600">Your files are encrypted and securely stored using industry-standard protocols for maximum protection.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:border-primary-200">
            <div className="bg-primary-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">Lightning Fast</h3>
            <p className="text-gray-600">Experience quick uploads and downloads for all file types and sizes with our optimized infrastructure.</p>
          </div>
          
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:border-primary-200">
            <div className="bg-primary-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl mb-3 text-gray-800">User-Friendly</h3>
            <p className="text-gray-600">Intuitive and easy-to-use interface designed to make file sharing and management simple for everyone.</p>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="container mx-auto px-4 mb-16">
        <div className="bg-primary-50 rounded-2xl p-10 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-6 md:mb-0 md:mr-8">
              <h2 className="text-2xl font-bold text-primary-800 mb-2">Ready to streamline your file sharing?</h2>
              <p className="text-gray-700">Join thousands of users who trust EMSI-Share with their files.</p>
            </div>
            <div className="flex-shrink-0">
              <Link
                href="/auth/register"
                className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-lg transition-colors shadow-md"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* How It Works Section */}
      <div className="container mx-auto px-4 mb-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">How EMSI-Share Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Our simple three-step process makes file sharing effortless
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8 justify-center">
          <div className="flex flex-col items-center text-center max-w-xs">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 relative">
              <span className="text-2xl font-bold text-primary-600">1</span>
              <div className="absolute w-24 h-1 bg-primary-200 top-1/2 -right-24 transform -translate-y-1/2 hidden md:block"></div>
            </div>
            <h3 className="font-bold text-xl mb-2 text-gray-800">Upload</h3>
            <p className="text-gray-600">Quickly upload your files to our secure cloud storage</p>
          </div>
          
          <div className="flex flex-col items-center text-center max-w-xs">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 relative">
              <span className="text-2xl font-bold text-primary-600">2</span>
              <div className="absolute w-24 h-1 bg-primary-200 top-1/2 -right-24 transform -translate-y-1/2 hidden md:block"></div>
            </div>
            <h3 className="font-bold text-xl mb-2 text-gray-800">Share</h3>
            <p className="text-gray-600">Generate secure links or invite specific people to access your files</p>
          </div>
          
          <div className="flex flex-col items-center text-center max-w-xs">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl font-bold text-primary-600">3</span>
            </div>
            <h3 className="font-bold text-xl mb-2 text-gray-800">Collaborate</h3>
            <p className="text-gray-600">Work together efficiently with real-time access to shared files</p>
          </div>
        </div>
    </div>
    </Layout>
  );
}
