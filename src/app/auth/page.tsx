import Layout from "@/components/Layout";
import Link from "next/link";

export default function AuthPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-primary-600 mb-4">Welcome to EMSI-Share</h1>
          <p className="text-xl text-gray-600">Choose an option to continue</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Login Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all hover:shadow-xl transform hover:-translate-y-1">
            <div className="bg-primary-50 p-8">
              <div className="text-center mb-4">
                <div className="mx-auto bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-primary-800 text-center">Sign In</h2>
              <p className="text-gray-600 mt-2 text-center">Already have an account?</p>
            </div>
            <div className="p-8">
              <p className="text-gray-600 mb-6">Sign in to your existing account to access your files and continue sharing documents.</p>
              <Link 
                href="/auth/login" 
                className="block w-full py-3 px-4 text-center bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
              >
                Sign In
              </Link>
            </div>
          </div>
          
          {/* Register Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all hover:shadow-xl transform hover:-translate-y-1">
            <div className="bg-primary-50 p-8">
              <div className="text-center mb-4">
                <div className="mx-auto bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-primary-800 text-center">Create Account</h2>
              <p className="text-gray-600 mt-2 text-center">New to EMSI-Share?</p>
            </div>
            <div className="p-8">
              <p className="text-gray-600 mb-6">Create a new account to start sharing documents securely with your colleagues and friends.</p>
              <Link 
                href="/auth/register" 
                className="block w-full py-3 px-4 text-center bg-white text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors font-medium"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
} 