import Layout from '@/components/Layout';

export default function About() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary-600 mb-4">About EMSI-Share</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A modern and secure platform for sharing files within the EMSI community
          </p>
        </div>
        
        {/* Main info section */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-10 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-8 items-center mb-8">
            <div className="bg-primary-50 p-6 rounded-xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">What is EMSI-Share?</h2>
              <p className="text-gray-700 mb-4 leading-relaxed">
                EMSI-Share is a simple and secure file sharing platform built specifically for EMSI students and staff. 
                It allows you to easily upload, store, and share files with your colleagues in a safe and organized environment.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Built using modern web technologies including Next.js and Supabase, EMSI-Share provides 
                a fast, reliable, and user-friendly experience for all your file sharing needs.
              </p>
            </div>
          </div>
        </div>
        
        {/* Features section */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-10 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Our Features</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">User-Friendly Interface</h3>
                <p className="text-gray-600">Simple and intuitive design makes file sharing a breeze for all users.</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">Secure Storage</h3>
                <p className="text-gray-600">Your files are encrypted and securely stored with industry-standard protocols.</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">Easy File Management</h3>
                <p className="text-gray-600">Organize, search, and manage your files efficiently with intuitive controls.</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">Quick Transfers</h3>
                <p className="text-gray-600">Fast uploads and downloads for files of all sizes and types.</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">Access Control</h3>
                <p className="text-gray-600">Control who can access your files with fine-grained permissions.</p>
              </div>
            </div>
            
            <div className="flex items-start p-4 rounded-lg hover:bg-primary-50 transition-colors">
              <div className="bg-primary-100 p-2 rounded-md mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-gray-800">Privacy Focused</h3>
                <p className="text-gray-600">We prioritize your privacy and data protection at every step.</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Call to Action */}
        <div className="bg-primary-50 rounded-xl shadow-md p-8 text-center">
          <h2 className="text-2xl font-bold text-primary-800 mb-4">Ready to get started?</h2>
          <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
            Join the EMSI-Share community today and experience a better way to share files.
          </p>
          <a 
            href="/auth/register" 
            className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Create an Account
          </a>
        </div>
      </div>
    </Layout>
  );
} 