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
}

export default function ModuleForm({
  isOpen,
  onClose,
  onSubmit,
  filieres,
  semesters,
  module,
  isEditing
}: ModuleFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedFilieres, setSelectedFilieres] = useState<Map<string, string | null>>(new Map());
  const [searchTerm, setSearchTerm] = useState('');
  const [step, setStep] = useState(1);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Module name is required');
      return;
    }
    
    try {
      setSubmitting(true);
      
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
    } catch (error) {
      setSubmitting(false);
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-75 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
      >
        <div className="p-5 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white flex items-center">
            {isEditing ? 'Edit Module' : 'Add New Module'}
            {step === 2 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-green-900 text-green-300 rounded-full">
                Step 2: Assign Filières
              </span>
            )}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
            disabled={submitting}
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-9rem)]">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="p-5"
              >
                <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                  {/* Module Basic Info */}
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                        Module Name*
                      </label>
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter module name"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">
                        Description
                      </label>
                      <textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter module description"
                      />
                    </div>
                  </div>
                  
                  {/* Step 1 Navigation */}
                  <div className="mt-6 flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-white bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                      disabled={!name.trim()}
                    >
                      Next Step: Assign Filières
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="p-5"
              >
                {/* Assign Filières */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Left Column - Filière Selection */}
                  <div>
                    <h3 className="text-green-400 font-medium mb-3">Available Filières</h3>
                    
                    {/* Search Box */}
                    <div className="relative mb-3">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        placeholder="Search filières..."
                        className="pl-10 pr-4 py-2 w-full bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    
                    {/* Filière List */}
                    <div className="bg-gray-700 bg-opacity-60 rounded-lg p-2 h-[300px] overflow-y-auto">
                      {filteredFilieres.length > 0 ? (
                        <ul className="space-y-1">
                          {filteredFilieres.map((filiere) => (
                            <li key={filiere.id} className="rounded-lg">
                              <button
                                type="button"
                                onClick={() => toggleFiliere(filiere.id)}
                                className={`w-full px-3 py-2 rounded-lg text-left flex items-center justify-between ${
                                  selectedFilieres.has(filiere.id) 
                                    ? 'bg-green-900 bg-opacity-50 text-white' 
                                    : 'hover:bg-gray-600 text-gray-300'
                                }`}
                              >
                                <span>{filiere.name}</span>
                                {selectedFilieres.has(filiere.id) ? (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="h-full flex items-center justify-center text-gray-400">
                          {searchTerm ? 'No filières matching your search' : 'No filières available'}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Right Column - Selected Filières & Semester Assignment */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-green-400 font-medium">Selected Filières</h3>
                      <span className="px-2 py-1 bg-green-900 bg-opacity-50 text-green-300 rounded-full text-xs">
                        {selectedCount} selected
                      </span>
                    </div>
                    
                    <div className="bg-gray-700 bg-opacity-60 rounded-lg p-2 h-[300px] overflow-y-auto">
                      {selectedCount > 0 ? (
                        <div className="space-y-4">
                          {Array.from(groupedBySemester.entries()).map(([semesterId, semFilieres]) => {
                            // Skip empty semesters
                            if (semFilieres.length === 0) return null;
                            
                            return (
                              <div key={semesterId || 'unassigned'} className="bg-gray-700 rounded-lg overflow-hidden">
                                <div className="bg-gray-600 px-3 py-1 flex items-center justify-between">
                                  <h4 className="text-sm font-medium text-gray-300">
                                    {getSemesterName(semesterId)}
                                  </h4>
                                  <span className="text-xs text-gray-400">
                                    {semFilieres.length} filière{semFilieres.length !== 1 ? 's' : ''}
                                  </span>
                                </div>
                                <ul className="p-1">
                                  {semFilieres.map((filiere) => (
                                    <li key={filiere.id} className="my-1 px-2 py-1 bg-gray-800 bg-opacity-50 rounded flex justify-between items-center">
                                      <span className="text-sm text-white">{filiere.name}</span>
                                      <div className="flex items-center space-x-1">
                                        <select
                                          value={selectedFilieres.get(filiere.id) || ''}
                                          onChange={(e) => updateFiliereSemester(
                                            filiere.id, 
                                            e.target.value === '' ? null : e.target.value
                                          )}
                                          className="text-xs bg-gray-900 border border-gray-600 rounded text-white p-1"
                                        >
                                          <option value="">No semester</option>
                                          {semesters.map((semester) => (
                                            <option key={semester.id} value={semester.id}>
                                              {semester.name}
                                            </option>
                                          ))}
                                        </select>
                                        <button
                                          type="button"
                                          onClick={() => toggleFiliere(filiere.id)}
                                          className="p-1 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded"
                                          aria-label="Remove"
                                        >
                                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                          </svg>
                                        </button>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                          </svg>
                          <p className="text-center text-sm">
                            No filières selected yet<br />
                            Click on filières in the left panel to add them
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Step 2 Navigation */}
                <div className="mt-6 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 text-white bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    Back
                  </button>
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-white bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Save Module
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
} 