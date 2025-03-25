'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ResourceTypesManagement() {
  const router = useRouter();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Resource Types Management</h1>
        <button
          onClick={() => router.push('/admin/dashboard')}
          className="flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>
      </div>
      
      <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-700">
        <p className="text-gray-300">This page will allow you to manage resource types (cours, TD, TP, etc.).</p>
        <p className="text-gray-400 mt-2">Coming soon: Create, update, and delete resource types.</p>
      </div>
    </div>
  );
} 