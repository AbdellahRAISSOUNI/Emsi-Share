'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Filiere {
  id: string;
  name: string;
}

interface Semester {
  id: string;
  name: string;
}

interface Relationship {
  id?: string;
  filiere_id: string;
  semester_id: string | null;
}

interface Module {
  id: string;
  name: string;
  description: string;
  relationships?: Relationship[];
}

interface ModuleFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  filieres: Filiere[];
  semesters: Semester[];
  module?: Module;
  isEditing: boolean;
  existingModules: Module[];
}

export default function ModuleForm({
  isOpen,
  onClose,
  onSubmit,
  filieres,
  semesters,
  module,
  isEditing,
  existingModules = []
}: ModuleFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedFilieres, setSelectedFilieres] = useState<Map<string, string | null>>(new Map());
  const [searchTerm, setSearchTerm] = useState('');
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<{
    name?: string;
    description?: string;
    filieres?: string;
    general?: string;
  }>({});

  // Reset form when module changes or form opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSearchTerm('');
      
      if (module && isEditing) {
        setName(module.name || '');
        setDescription(module.description || '');
        
        // Initialize selected filieres from module relationships
        const filiereMap = new Map<string, string | null>();
        
        if (module.relationships) {
          module.relationships.forEach(rel => {
            filiereMap.set(rel.filiere_id, rel.semester_id);
          });
        }
        
        setSelectedFilieres(filiereMap);
      } else {
        // Reset form for new module
        setName('');
        setDescription('');
        setSelectedFilieres(new Map());
      }
    }
  }, [isOpen, module, isEditing, filieres]);

  const toggleFiliere = (filiereId: string) => {
    setSelectedFilieres(prev => {
      const newMap = new Map(prev);
      if (newMap.has(filiereId)) {
        newMap.delete(filiereId);
      } else {
        newMap.set(filiereId, null);
      }
      return newMap;
    });
  };
  
  const updateFiliereSemester = (filiereId: string, semesterId: string | null) => {
    setSelectedFilieres(prev => {
      const newMap = new Map(prev);
      newMap.set(filiereId, semesterId);
      return newMap;
    });
  };

  // Validate form for step 1
  const validateStep1 = () => {
    const newErrors: typeof errors = {};
    let isValid = true;

    // Check required name field
    if (!name.trim()) {
      newErrors.name = 'Module name is required';
      isValid = false;
    } else if (name.trim().length < 2) {
      newErrors.name = 'Module name must be at least 2 characters';
      isValid = false;
    } else if (name.trim().length > 100) {
      newErrors.name = 'Module name cannot exceed 100 characters';
      isValid = false;
    }

    // Check for duplicate names (only for new modules or when name has changed)
    if (!isEditing || (module && name.trim() !== module.name)) {
      const normalizedName = name.trim().toLowerCase();
      const duplicateName = existingModules.some(
        m => m.name.toLowerCase() === normalizedName && m.id !== (module?.id || '')
      );
      
      if (duplicateName) {
        newErrors.name = 'This module name is already in use';
        newErrors.general = 'A module with this name already exists. Please choose a different name.';
        isValid = false;
      }
    }

    // Check description length if provided
    if (description && description.length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Handle next step with validation
  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation
    if (!validateStep1()) {
      setStep(1); // Return to step 1 if there are errors there
      return;
    }

    // Validate filière selections
    if (selectedFilieres.size === 0) {
      setErrors({
        ...errors,
        filieres: 'Please select at least one filière for this module'
      });
      return;
    }
    
    try {
      setSubmitting(true);
      setErrors({});
      
      // Prepare relationships data from the Map
      const relationships = Array.from(selectedFilieres.entries()).map(([filiere_id, semester_id]) => ({
        filiere_id,
        semester_id
      }));
      
      const moduleData = {
        id: module?.id,
        name,
        description,
        relationships
      };
      
      await onSubmit(moduleData);
      setSubmitting(false);
      onClose();
    } catch (error: any) {
      setSubmitting(false);
      
      // Handle different types of errors
      if (typeof error === 'object' && error !== null) {
        const errorMessage = error.message || 'An unknown error occurred';
        
        // Check for specific error types
        if (errorMessage.toLowerCase().includes('duplicate') || 
            errorMessage.toLowerCase().includes('already exists') ||
            errorMessage.toLowerCase().includes('already in use')) {
          // Handle duplicate module name error
          setErrors({
            name: 'This module name is already in use',
            general: 'Module with this name already exists. Please use a different name.'
          });
          setStep(1); // Go back to step 1 for name error
        } else {
          // Generic error handling
          setErrors({
            general: errorMessage
          });
        }
      } else {
        // Fallback error message
        setErrors({
          general: 'Failed to save module. Please try again.'
        });
      }
      
      toast.error('Failed to save module');
    }
  };

  // Filter filieres based on search term
  const filteredFilieres = useMemo(() => {
    return filieres.filter(filiere => 
      filiere.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [filieres, searchTerm]);

  // Get the count of selected filieres for the badge
  const selectedCount = selectedFilieres.size;

  // Group selected filieres by semester for display
  const groupedBySemester = useMemo(() => {
    const grouped = new Map<string | null, Filiere[]>();
    
    // Initialize with all semesters plus 'Not Assigned'
    grouped.set(null, []);
    semesters.forEach(sem => {
      grouped.set(sem.id, []);
    });
    
    // Group filieres by their assigned semester
    Array.from(selectedFilieres.entries()).forEach(([filiereId, semesterId]) => {
      const filiere = filieres.find(f => f.id === filiereId);
      if (filiere) {
        const semFilieres = grouped.get(semesterId) || [];
        semFilieres.push(filiere);
        grouped.set(semesterId, semFilieres);
      }
    });
    
    return grouped;
  }, [selectedFilieres, filieres, semesters]);

  const getSemesterName = (semesterId: string | null) => {
    if (semesterId === null) return 'Not Assigned';
    const semester = semesters.find(s => s.id === semesterId);
    return semester ? semester.name : 'Unknown';
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(75, 85, 99, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(107, 114, 128, 0.7);
        }
      `}</style>
      
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="bg-gradient-to-br from-gray-800 to-gray-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-white">
                    {isEditing ? 'Edit Module' : 'Create New Module'}
                  </h2>
                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700/50 transition-colors"
                    aria-label="Close modal"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* General Error Message Display */}
                {errors.general && (
                  <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-sm flex items-start">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{errors.general}</span>
                  </div>
                )}

                {/* Step Indicator */}
                {step === 1 ? (
                  <span className="text-xs text-gray-400">
                    Step 1: Module Details
                  </span>
                ) : (
                  <span className="text-xs text-gray-400">
                    Step 2: Assign Filières
                  </span>
                )}

                {step === 1 ? (
                  <div>
                    <div className={`${
                      errors.name ? 'border-red-500 bg-red-500/10' : 'border-gray-600/50 focus-within:border-green-500/60 bg-gray-700/50'
                    } border rounded-lg p-3 transition-all`}>
                      <label htmlFor="module-name" className="block text-xs text-gray-400 mb-1 uppercase tracking-wide">
                        Module Name*
                      </label>
                      <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 mr-2 ${errors.name ? 'text-red-400' : 'text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <input
                          type="text"
                          id="module-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter module name"
                          className={`w-full bg-transparent text-white border-none focus:outline-none focus:ring-0 ${errors.name ? 'placeholder-red-300/50' : 'placeholder-gray-500'}`}
                          autoFocus
                        />
                        {errors.name && (
                          <div className="text-red-400 ml-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-4 border border-gray-600/50 focus-within:border-gray-500/60 bg-gray-700/50 rounded-lg p-3 transition-all">
                      <div className="flex justify-between items-center mb-1">
                        <label htmlFor="module-description" className="block text-xs text-gray-400 uppercase tracking-wide">
                          Description
                        </label>
                        <span className={`text-xs ${description.length > 500 ? 'text-red-400' : 'text-gray-500'}`}>
                          {description.length}/500
                        </span>
                      </div>
                      <div className="flex">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-400 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                        </svg>
                        <textarea
                          id="module-description"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Enter module description (optional)"
                          rows={3}
                          className="w-full bg-transparent text-white border-none focus:outline-none focus:ring-0 resize-none custom-scrollbar placeholder-gray-500"
                        />
                      </div>
                      {errors.description && (
                        <div className="mt-1 text-red-400 text-xs flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          {errors.description}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 mt-3">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mr-3 shadow-md">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <h3 className="text-md font-medium text-gray-100">
                          Assign Filières
                          {selectedCount > 0 && (
                            <span className="ml-2 px-2 py-0.5 text-xs bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/30 shadow-inner">
                              {selectedCount} selected
                            </span>
                          )}
                        </h3>
                      </div>
                      <div className="relative w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          placeholder="Search filières..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 w-full bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                        />
                      </div>
                    </div>
                    
                    {/* Filières List */}
                    <div className={`bg-gray-750/50 rounded-xl border backdrop-blur-sm ${
                      errors.filieres ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 'border-gray-700/50'
                    }`}>
                      {filteredFilieres.length > 0 ? (
                        <>
                          <div className="p-2 flex justify-between items-center border-b border-gray-700/50">
                            <div className="text-xs text-gray-400">
                              {filteredFilieres.length} filières found
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const allSelected = filteredFilieres.every(f => selectedFilieres.has(f.id));
                                if (allSelected) {
                                  // If all are selected, deselect all
                                  const newMap = new Map(selectedFilieres);
                                  filteredFilieres.forEach(f => newMap.delete(f.id));
                                  setSelectedFilieres(newMap);
                                } else {
                                  // Select all displayed filières
                                  const newMap = new Map(selectedFilieres);
                                  filteredFilieres.forEach(f => {
                                    if (!newMap.has(f.id)) {
                                      newMap.set(f.id, null);
                                    }
                                  });
                                  setSelectedFilieres(newMap);
                                }
                              }}
                              className="text-xs py-1 px-3 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors flex items-center"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                              </svg>
                              {filteredFilieres.every(f => selectedFilieres.has(f.id)) ? 'Deselect All' : 'Select All'}
                            </button>
                          </div>
                          <div className="max-h-64 overflow-y-auto custom-scrollbar">
                            <ul className="divide-y divide-gray-700/50">
                              {filteredFilieres.map(filiere => (
                                <li key={filiere.id} className={`p-3 hover:bg-gray-700/30 transition-colors ${
                                  selectedFilieres.has(filiere.id) ? 'bg-blue-500/10 border-l-4 border-blue-500' : ''
                                }`}>
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                      <input
                                        type="checkbox"
                                        id={`filiere-${filiere.id}`}
                                        checked={selectedFilieres.has(filiere.id)}
                                        onChange={() => toggleFiliere(filiere.id)}
                                        className="h-4 w-4 rounded text-blue-500 bg-gray-700 border-gray-500 focus:ring-blue-500 focus:ring-offset-gray-800 transition-all"
                                      />
                                    </div>
                                    <label 
                                      htmlFor={`filiere-${filiere.id}`}
                                      className={`ml-3 text-sm flex-grow cursor-pointer ${
                                        selectedFilieres.has(filiere.id) ? 'text-blue-200 font-medium' : 'text-gray-200'
                                      }`}
                                    >
                                      {filiere.name}
                                    </label>
                                    
                                    {selectedFilieres.has(filiere.id) && (
                                      <div className="flex-shrink-0 relative">
                                        <select
                                          value={selectedFilieres.get(filiere.id) || ''}
                                          onChange={(e) => updateFiliereSemester(filiere.id, e.target.value || null)}
                                          className="appearance-none bg-gray-800/80 text-xs border border-blue-500/30 rounded-lg py-1.5 pl-3 pr-8 text-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-inner"
                                        >
                                          <option value="">Not Assigned</option>
                                          {semesters.map(semester => (
                                            <option key={semester.id} value={semester.id}>
                                              {semester.name}
                                            </option>
                                          ))}
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                          <svg className="h-3 w-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                          </svg>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </>
                      ) : (
                        <div className="p-6 text-center text-gray-400">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          <p>No filières found matching <span className="font-semibold text-gray-300">"{searchTerm}"</span></p>
                          <button 
                            onClick={() => setSearchTerm('')}
                            className="mt-2 px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 transition-colors"
                          >
                            Clear search
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {errors.filieres && (
                      <div className="mb-1 mt-3 text-red-400 text-sm flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        {errors.filieres}
                      </div>
                    )}
                  </div>
                )}

                {/* Selected Filières Summary */}
                {selectedCount > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center mb-3">
                      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mr-2 shadow-md">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-md font-medium text-gray-100">Selected Filières</h3>
                    </div>
                    <div className="bg-gray-800/40 rounded-xl border border-gray-700/50 p-4 backdrop-blur-sm shadow-inner">
                      {Array.from(groupedBySemester.entries()).map(([semesterId, filieres]) => (
                        filieres.length > 0 && (
                          <div key={semesterId || 'unassigned'} className="mb-4 last:mb-0">
                            <h4 className={`text-sm font-medium mb-2 flex items-center ${
                              semesterId ? 'text-yellow-400' : 'text-gray-400'
                            }`}>
                              {semesterId ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              )}
                              {getSemesterName(semesterId)}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {filieres.map((filiere) => (
                                <span 
                                  key={filiere.id}
                                  className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30 shadow-sm"
                                >
                                  {filiere.name}
                                  <button
                                    type="button"
                                    onClick={() => toggleFiliere(filiere.id)}
                                    className="ml-1.5 text-blue-300 hover:text-white focus:outline-none"
                                    aria-label={`Remove ${filiere.name}`}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-gray-800/60 px-6 py-4 flex justify-between items-center">
                {step === 1 ? (
                  <div className="text-sm text-gray-400">
                    <span className="text-red-400">*</span> Required fields
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-gray-300 hover:text-white px-4 py-2 rounded-lg hover:bg-gray-700/70 transition-colors flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>
                )}
                {step === 1 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg transition-all shadow-md hover:shadow-lg flex items-center font-medium"
                  >
                    Continue
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg transition-all shadow-md hover:shadow-lg flex items-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        {isEditing ? 'Save Changes' : 'Create Module'}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
} 