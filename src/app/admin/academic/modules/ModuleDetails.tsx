'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

interface Filiere {
  id: string;
  name: string;
}

interface Semester {
  id: string;
  name: string;
}

interface Relationship {
  id: string;
  filiere_id: string;
  semester_id: string | null;
  filieres: Filiere;
  semesters: Semester | null;
}

interface Module {
  id: string;
  name: string;
  description: string;
  created_at: string;
  filieres: Filiere[];
  relationships: Relationship[];
  resourceCount: number;
}

interface ModuleDetailsProps {
  moduleId: string;
  onClose: () => void;
  onEdit: (module: Module) => void;
}

export default function ModuleDetails({ moduleId, onClose, onEdit }: ModuleDetailsProps) {
  const [module, setModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModuleDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/admin/modules/${moduleId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch module details');
        }
        
        const data = await response.json();
        setModule(data);
      } catch (err: any) {
        setError(err.message || 'Error loading module details');
        toast.error('Error loading module details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchModuleDetails();
  }, [moduleId]);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl h-full flex items-center justify-center border border-gray-700/50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error || !module) {
    return (
      <div className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl p-5 border border-gray-700/50">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Module Details</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="text-red-400 p-4 bg-red-500/10 rounded-lg border border-red-500/20">
          {error || 'Failed to load module details'}
        </div>
      </div>
    );
  }

  // Group relationships by filiere for better display
  const groupedBySemester = module.relationships.reduce((acc, rel) => {
    const semesterName = rel.semesters?.name || 'Not Assigned';
    if (!acc[semesterName]) {
      acc[semesterName] = [];
    }
    acc[semesterName].push(rel);
    return acc;
  }, {} as Record<string, Relationship[]>);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-gray-800/90 to-gray-900/90 rounded-xl shadow-xl h-full flex flex-col overflow-hidden border border-gray-700/50"
    >
      {/* Module Header */}
      <div className="relative bg-gradient-to-r from-green-600/70 to-green-900/70 p-5 border-b border-green-500/20">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-200 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <h2 className="text-xl font-bold text-white mb-2 pr-8">{module.name}</h2>
        
        <div className="flex items-center text-green-100 text-sm">
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(module.created_at).toLocaleDateString()}
          </span>
          <span className="mx-3">•</span>
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {module.resourceCount} Resources
          </span>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 p-4 border-b border-gray-700/40">
        <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-lg p-3 border border-gray-700/30">
          <div className="flex items-center mb-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-blue-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span className="text-xs text-gray-400">Filières</span>
          </div>
          <div className="text-xl font-bold text-white">{module.relationships?.length || 0}</div>
        </div>
        <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-lg p-3 border border-gray-700/30">
          <div className="flex items-center mb-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-purple-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-xs text-gray-400">Resources</span>
          </div>
          <div className="text-xl font-bold text-white">{module.resourceCount || 0}</div>
        </div>
      </div>
      
      {/* Module Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* Description */}
        {module.description && (
          <div className="mb-6">
            <h3 className="text-green-400 font-medium mb-2 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              Description
            </h3>
            <p className="text-gray-300 bg-gray-700/40 p-3 rounded-lg border border-gray-600/30">
              {module.description}
            </p>
          </div>
        )}
        
        {/* Filière Assignments */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-green-400 font-medium flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Filière Assignments
            </h3>
            <button
              onClick={() => onEdit(module)}
              className="text-xs bg-gray-700/50 hover:bg-gray-600/70 text-gray-300 px-3 py-1 rounded-lg flex items-center transition-all border border-gray-600/30"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Assignments
            </button>
          </div>
          
          {Object.keys(groupedBySemester).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(groupedBySemester).map(([semesterName, relationships]) => (
                <div key={semesterName} className="rounded-lg overflow-hidden border border-gray-700/50">
                  <div className="bg-gray-700/50 py-2 px-3">
                    <h4 className={`text-sm font-medium ${semesterName === 'Not Assigned' ? 'text-gray-400' : 'text-yellow-400'}`}>
                      {semesterName}
                    </h4>
                  </div>
                  <div className="bg-gray-700/20 p-1">
                    <div className="flex flex-wrap gap-2 p-2">
                      {relationships.map((rel) => (
                        <span 
                          key={rel.id} 
                          className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20"
                        >
                          {rel.filieres.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-700/20 rounded-lg p-4 text-center text-gray-400 border border-gray-700/40">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm">
                This module is not assigned to any filières yet.
                <br />Click "Edit Assignments" to add some.
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Actions */}
      <div className="p-4 bg-gray-900/80 border-t border-gray-700/50 flex justify-between items-center">
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800/50"
        >
          Close
        </button>
        <button
          onClick={() => onEdit(module)}
          className="flex items-center justify-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all shadow-md hover:shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit Module
        </button>
      </div>
    </motion.div>
  );
} 