"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

// Form types
interface FormData {
  title: string;
  description: string;
  resourceTypeId: string;
  filiereId: string;
  moduleId: string;
  semesterId: string;
  academicYearId: string;
  campusId: string;
  driveLink: string;
}

// Dropdown option types
interface DropdownOption {
  id: string;
  name: string;
}

// Database types for modules and relations
interface Module extends DropdownOption {
  filiere_id?: string;
}

interface ModuleFiliere {
  module_id: string;
  filiere_id: string;
}

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Add useEffect to check authentication status
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    resourceTypeId: "",
    filiereId: "",
    moduleId: "",
    semesterId: "",
    academicYearId: "",
    campusId: "",
    driveLink: "",
  });

  // Dropdown options
  const [resourceTypes, setResourceTypes] = useState<DropdownOption[]>([]);
  const [filieres, setFilieres] = useState<DropdownOption[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [semesters, setSemesters] = useState<DropdownOption[]>([]);
  const [academicYears, setAcademicYears] = useState<DropdownOption[]>([]);
  const [campuses, setCampuses] = useState<DropdownOption[]>([]);

  // Load dropdown options from Supabase
  useEffect(() => {
    async function loadOptions() {
      try {
        // Check if user is authenticated
        if (!user) {
          router.push('/login');
          return;
        }

        // Fetch resource types
        const { data: resourceTypesData, error: resourceTypesError } = await supabase
          .from("resource_types")
          .select("id, name");
        
        if (resourceTypesError) {
          if (resourceTypesError.message.includes('Invalid Refresh Token')) {
            router.push('/login');
            return;
          }
          console.error("Error fetching resource types:", resourceTypesError);
        } else {
          setResourceTypes(Array.isArray(resourceTypesData) ? resourceTypesData : []);
        }

        // Fetch filieres
        const { data: filieresData, error: filieresError } = await supabase
          .from("filieres")
          .select("id, name");
        
        if (filieresError) {
          console.error("Error fetching filieres:", filieresError);
        } else {
          setFilieres(Array.isArray(filieresData) ? filieresData : []);
        }

        // Fetch semesters
        const { data: semestersData, error: semestersError } = await supabase
          .from("semesters")
          .select("id, name");
        
        if (semestersError) {
          console.error("Error fetching semesters:", semestersError);
        } else {
          setSemesters(Array.isArray(semestersData) ? semestersData : []);
        }

        // Fetch academic years
        const { data: academicYearsData, error: academicYearsError } = await supabase
          .from("academic_years")
          .select("id, year_range");
        
        if (academicYearsError) {
          console.error("Error fetching academic years:", academicYearsError);
        } else {
          // Map the response to match the DropdownOption interface
          const formattedYears = Array.isArray(academicYearsData) 
            ? academicYearsData.map(year => ({
                id: year.id,
                name: year.year_range
              }))
            : [];
          
          setAcademicYears(formattedYears);
        }

        // Fetch campuses
        const { data: campusesData, error: campusesError } = await supabase
          .from("campuses")
          .select("id, name");
        
        if (campusesError) {
          console.error("Error fetching campuses:", campusesError);
        } else {
          setCampuses(Array.isArray(campusesData) ? campusesData : []);
        }
      } catch (error) {
        console.error("Error loading form options:", error);
        setErrorMessage("Failed to load form options. Please try again.");
      }
    }

    loadOptions();
  }, [user, router]);

  // Fetch modules when filiere changes
  useEffect(() => {
    async function loadModules() {
      if (!formData.filiereId) {
        setModules([]);
        return;
      }

      try {
        console.log("Attempting to load modules for filiere ID:", formData.filiereId);
        
        // Approach 1: Try direct query without chaining (avoids TypeScript errors)
        const directResult = await supabase
          .from("modules")
          .select("id, name, filiere_id");
          
        // Then filter client-side to avoid TypeScript issues with .eq()
        if (directResult.data && Array.isArray(directResult.data)) {
          // Filter modules that belong to the selected filiere
          const filteredModules = directResult.data.filter(
            (module: Module) => module.filiere_id === formData.filiereId
          );
          
          if (filteredModules.length > 0) {
            console.log("Found modules via direct query:", filteredModules);
            setModules(filteredModules);
            return;
          }
        }
        
        // Approach 2: Try the many-to-many relationship through module_filiere
        // This will work if the schema has been updated to use junction table
        console.log("Trying many-to-many relationship via module_filiere table");
        
        try {
          // First get all module IDs from the relation table
          const relationResult = await supabase
            .from("module_filiere")
            .select("module_id, filiere_id");
            
          if (relationResult.error) {
            console.log("module_filiere table not found, likely not using many-to-many schema");
          } else if (relationResult.data && Array.isArray(relationResult.data)) {
            // Filter the relations that match our filiere
            const relevantRelations = relationResult.data.filter(
              (relation: ModuleFiliere) => relation.filiere_id === formData.filiereId
            );
            
            if (relevantRelations.length > 0) {
              const moduleIds = relevantRelations.map(r => r.module_id);
              
              // Get the actual modules
              const modulesResult = await supabase
                .from("modules")
                .select("id, name");
                
              if (modulesResult.data && Array.isArray(modulesResult.data)) {
                // Filter client-side to get only the modules we need
                const matchingModules = modulesResult.data.filter(
                  (module: Module) => moduleIds.includes(module.id)
                );
                
                console.log("Found modules via relation table:", matchingModules);
                setModules(matchingModules);
                return;
              }
            }
          }
        } catch (relationError) {
          console.log("Error with module relationship query:", relationError);
          // Continue to fallback approach
        }
        
        // Fallback: Set empty array if no modules found with any approach
        console.log("No modules found for the selected filiere");
        setModules([]);
      } catch (error) {
        console.error("Critical error loading modules:", error);
        setModules([]);
      }
    }

    loadModules();
  }, [formData.filiereId]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Validate Google Drive URL
  const isValidDriveLink = (url: string) => {
    const driveRegex = /^https:\/\/(drive\.google\.com\/file\/d\/|drive\.google\.com\/drive\/folders\/|docs\.google\.com\/|drive\.google\.com\/open)/i;
    return driveRegex.test(url);
  };

  // Show confirmation before submission
  const handleShowConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.title || !formData.resourceTypeId || !formData.driveLink) {
      setErrorMessage("Please fill in all required fields");
      return;
    }

    // Validate Drive link
    if (!isValidDriveLink(formData.driveLink)) {
      setErrorMessage("Please enter a valid Google Drive, Google Docs, or Google Sheets link");
      return;
    }
    
    setErrorMessage("");
    setShowConfirmation(true);
  };
  
  // Handle form cancellation (go back to edit)
  const handleCancelSubmit = () => {
    setShowConfirmation(false);
  };

  // Handle final form submission
  const handleSubmit = async () => {
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (!user) {
        router.push('/login');
        return;
      }

      // Create resource record in the database
      const resourceData = {
        title: formData.title,
        description: formData.description || null,
        resource_url: formData.driveLink,
        resource_type_id: formData.resourceTypeId,
        filiere_id: formData.filiereId || null,
        module_id: formData.moduleId || null,
        semester_id: formData.semesterId || null,
        academic_year_id: formData.academicYearId || null,
        campus_id: formData.campusId || null,
        owner_id: user.id,
      };

      console.log("Submitting resource data:", resourceData);

      try {
        const { error } = await supabase
          .from('resources')
          .insert([resourceData]);
          
        if (error) {
          if (error.message.includes('Invalid Refresh Token')) {
            router.push('/login');
            return;
          }
          console.error("Supabase error details:", error);
          throw new Error(error.message || "Failed to save resource");
        }
        
        // Success! (No need to query the inserted data since we don't use it)
        setSuccessMessage("Resource shared successfully!");
        
        // Reset form and hide confirmation
        setFormData({
          title: "",
          description: "",
          resourceTypeId: "",
          filiereId: "",
          moduleId: "",
          semesterId: "",
          academicYearId: "",
          campusId: "",
          driveLink: "",
        });
        setShowConfirmation(false);

        // Redirect to the resource page after a short delay
        setTimeout(() => {
          router.push('/dashboard/files');
        }, 2000);
      } catch (dbError: any) {
        console.error("Database operation error:", dbError);
        throw new Error(dbError.message || "Database error. Please try again.");
      }
    } catch (error: any) {
      console.error("Error sharing resource:", error);
      setErrorMessage(error.message || "Failed to share resource. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Get option name by ID
  const getOptionName = (options: DropdownOption[], id: string): string => {
    const option = options.find(opt => opt.id === id);
    return option ? option.name : "Not specified";
  };

  return (
    <div className="bg-gradient-to-br from-green-50 via-teal-50 to-emerald-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <style jsx global>{`
        @keyframes shine {
          0% {
            background-position: -100px;
          }
          40%, 100% {
            background-position: 140px;
          }
        }
        @keyframes pulse-gentle {
          0%, 100% {
            transform: scale(1);
            opacity: 0.1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.3;
          }
        }
        @keyframes fade-in {
          0% {
            opacity: 0.4;
          }
          100% {
            opacity: 1;
          }
        }
        .animate-shine {
          background-size: 200px 100%;
          background-repeat: no-repeat;
          animation: shine 3s infinite linear;
        }
        .animate-pulse-gentle {
          animation: pulse-gentle 2s ease-in-out infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-in-out;
        }
      `}</style>
      <div className="max-w-5xl mx-auto">
        {/* Header with illustration */}
        <div className="mb-4 flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0 md:mr-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 flex items-center">
              <span className="bg-gradient-to-r from-green-600 via-teal-500 to-emerald-500 text-transparent bg-clip-text transition-all duration-300">Share Knowledge</span>
            </h1>
            <p className="text-base text-gray-600 max-w-lg animate-fade-in">
              Contribute to the EMSI community by sharing valuable educational resources with your peers
              <span className="inline-block ml-1 text-green-500">.</span>
              <span className="inline-block ml-0.5 text-blue-500">.</span>
              <span className="inline-block ml-0.5 text-purple-500">.</span>
            </p>
            <div className="mt-2 hidden md:flex space-x-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Easy Sharing
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                <svg className="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Organized Content
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                <svg className="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Community Access
              </span>
            </div>
          </div>
          <div className="w-40 h-40 flex-shrink-0 rounded-full bg-gradient-to-br from-white to-green-50 p-5 shadow-lg border border-green-200 flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-green-200 to-teal-200 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-full"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-green-100 opacity-50 rounded-full"></div>
            <div className="relative">
              <svg className="w-24 h-24 text-green-500 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 18H17V16H7V18Z" fill="currentColor" />
                <path d="M17 14H7V12H17V14Z" fill="currentColor" />
                <path d="M7 10H11V8H7V10Z" fill="currentColor" />
                <path fillRule="evenodd" clipRule="evenodd" d="M6 2C4.34315 2 3 3.34315 3 5V19C3 20.6569 4.34315 22 6 22H18C19.6569 22 21 20.6569 21 19V9C21 5.13401 17.866 2 14 2H6ZM6 4H13V9H19V19C19 19.5523 18.5523 20 18 20H6C5.44772 20 5 19.5523 5 19V5C5 4.44772 5.44772 4 6 4ZM15 4.10002C16.6113 4.4271 17.9413 5.52906 18.584 7H15V4.10002Z" fill="currentColor" />
              </svg>
              <div className="absolute inset-0 mx-auto my-auto w-20 h-20 rounded-full animate-pulse-gentle opacity-0 group-hover:opacity-20 bg-green-300"></div>
            </div>
          </div>
        </div>

        {/* Notification messages */}
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md animate-pulse">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md animate-pulse">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414-1.414l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-emerald-200 transform transition-all animate-fade-in">
              <div className="bg-gradient-to-r from-green-600 via-teal-500 to-emerald-500 p-4 flex justify-between items-center rounded-t-2xl">
                <h2 className="text-white font-bold text-lg tracking-wide drop-shadow-sm flex items-center">
                  <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Confirm Resource Details
                </h2>
                <button 
                  onClick={handleCancelSubmit}
                  className="text-white/80 hover:text-white transition-colors focus:outline-none"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-5 space-y-4">
                <p className="text-gray-700 text-sm mb-3">Please verify the details of the resource you are about to share:</p>
                
                <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase">TITLE</h3>
                      <p className="text-gray-800 font-medium text-sm">{formData.title}</p>
                    </div>
                    
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase">RESOURCE TYPE</h3>
                      <p className="text-gray-800 font-medium text-sm">{getOptionName(resourceTypes, formData.resourceTypeId)}</p>
                    </div>
                    
                    {formData.description && (
                      <div className="md:col-span-2">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">DESCRIPTION</h3>
                        <p className="text-gray-800 text-sm">{formData.description}</p>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="text-xs font-semibold text-gray-500 uppercase">GOOGLE DRIVE LINK</h3>
                      <a href={formData.driveLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate block text-sm">
                        {formData.driveLink}
                      </a>
                    </div>
                  </div>
                  
                  <hr className="border-gray-200" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {formData.filiereId && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">DEPARTMENT</h3>
                        <p className="text-gray-800 text-sm">{getOptionName(filieres, formData.filiereId)}</p>
                      </div>
                    )}
                    
                    {formData.moduleId && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">MODULE</h3>
                        <p className="text-gray-800 text-sm">{getOptionName(modules, formData.moduleId)}</p>
                      </div>
                    )}
                    
                    {formData.semesterId && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">SEMESTER</h3>
                        <p className="text-gray-800 text-sm">{getOptionName(semesters, formData.semesterId)}</p>
                      </div>
                    )}
                    
                    {formData.academicYearId && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">ACADEMIC YEAR</h3>
                        <p className="text-gray-800 text-sm">{getOptionName(academicYears, formData.academicYearId)}</p>
                      </div>
                    )}
                    
                    {formData.campusId && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase">CAMPUS</h3>
                        <p className="text-gray-800 text-sm">{getOptionName(campuses, formData.campusId)}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-50 flex justify-end space-x-3 rounded-b-2xl border-t border-gray-100">
                <button
                  onClick={handleCancelSubmit}
                  className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all"
                >
                  Edit Details
                </button>
                
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`px-4 py-2 bg-gradient-to-r from-green-600 via-teal-500 to-emerald-500 text-white text-sm font-medium rounded-lg hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-green-300 transition-all flex items-center justify-center ${isLoading ? 'opacity-80 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sharing Resource...
                    </>
                  ) : (
                    <>Confirm & Share</>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm border border-gray-100 transition-all duration-300 hover:shadow-2xl">
          {/* Progress steps */}
          <div className="bg-gradient-to-r from-green-600 via-teal-500 to-emerald-500 p-5 flex justify-between items-center bg-opacity-90">
            <h2 className="text-white font-bold text-xl tracking-wide drop-shadow-sm flex items-center">
              <svg className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12" />
              </svg>
              Upload Resource
            </h2>
            <div className="hidden sm:flex items-center space-x-4 text-white">
              <div className="flex items-center">
                <span className="h-8 w-8 flex items-center justify-center rounded-full bg-white text-green-600 font-bold drop-shadow-md">1</span>
                <span className="ml-2 text-sm font-medium">Resource Info</span>
              </div>
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <div className="flex items-center opacity-60">
                <span className="h-8 w-8 flex items-center justify-center rounded-full bg-white/30 text-white font-bold">2</span>
                <span className="ml-2 text-sm font-medium">Submit</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleShowConfirmation} className="p-6 sm:p-8 relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-200 via-teal-200 to-emerald-200"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <div className="p-1.5 rounded-md bg-green-100 text-green-600 mr-3">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  Basic Information
                </h3>
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="title"
                      name="title"
                      type="text"
                      required
                      value={formData.title}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 shadow-sm hover:border-green-300"
                      placeholder="E.g., Web Development Course Notes"
                    />
                  </div>

                  {/* Google Drive Link */}
                  <div>
                    <label htmlFor="driveLink" className="block text-sm font-medium text-gray-700 mb-1">
                      Google Drive Link <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                          <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                        </svg>
                      </div>
                      <input
                        id="driveLink"
                        name="driveLink"
                        type="url"
                        required
                        value={formData.driveLink}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 shadow-sm hover:border-green-300"
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    </div>
                    <p className="mt-2 text-sm text-gray-500 flex items-center">
                      <svg className="h-4 w-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      Enter a Google Drive link that allows others to view or download the resource
                    </p>
                  </div>
                
                  {/* Description */}
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 shadow-sm hover:border-green-300 scrollbar-thin scrollbar-thumb-green-200 scrollbar-track-transparent"
                      placeholder="Briefly describe this resource..."
                    />
                  </div>
                </div>
              </div>

              {/* Resource Type */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl shadow-sm border border-blue-100 hover:shadow-md transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <div className="p-1.5 rounded-md bg-blue-100 text-blue-600 mr-3">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                    </svg>
                  </div>
                  Resource Type
                </h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="resourceTypeId" className="block text-sm font-medium text-gray-700 mb-1">
                      Resource Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="resourceTypeId"
                      name="resourceTypeId"
                      required
                      value={formData.resourceTypeId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm appearance-none bg-white bg-no-repeat bg-right hover:border-blue-300"
                      style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")", backgroundSize: "1.5em 1.5em", paddingRight: "2.5rem" }}
                    >
                      <option value="">Select resource type</option>
                      {resourceTypes.map(type => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Academic Info */}
              <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-6 rounded-xl shadow-sm border border-purple-100 hover:shadow-md transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <div className="p-1.5 rounded-md bg-purple-100 text-purple-600 mr-3">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                    </svg>
                  </div>
                  Academic Information
                </h3>
                <div className="space-y-4">
                  {/* Filiere (Department) */}
                  <div>
                    <label htmlFor="filiereId" className="block text-sm font-medium text-gray-700 mb-1">
                      Department
                    </label>
                    <select
                      id="filiereId"
                      name="filiereId"
                      value={formData.filiereId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 shadow-sm"
                    >
                      <option value="">Select department</option>
                      {filieres.map(filiere => (
                        <option key={filiere.id} value={filiere.id}>{filiere.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Module (Subject) */}
                  <div>
                    <label htmlFor="moduleId" className="block text-sm font-medium text-gray-700 mb-1">
                      Module
                    </label>
                    <select
                      id="moduleId"
                      name="moduleId"
                      value={formData.moduleId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 shadow-sm"
                      disabled={!formData.filiereId}
                    >
                      <option value="">Select module</option>
                      {modules.map(module => (
                        <option key={module.id} value={module.id}>{module.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-xl shadow-sm border border-orange-100 hover:shadow-md transition-all duration-300">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <div className="p-1.5 rounded-md bg-orange-100 text-orange-600 mr-3">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm4.707 3.707a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L8.414 9H10a3 3 0 013 3v1a1 1 0 102 0v-1a5 5 0 00-5-5H8.414l1.293-1.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  Additional Details
                </h3>
                <div className="space-y-4">
                  {/* Semester */}
                  <div>
                    <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 mb-1">
                      Semester
                    </label>
                    <select
                      id="semesterId"
                      name="semesterId"
                      value={formData.semesterId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 shadow-sm"
                    >
                      <option value="">Select semester</option>
                      {semesters.map(semester => (
                        <option key={semester.id} value={semester.id}>{semester.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Academic Year */}
                    <div>
                      <label htmlFor="academicYearId" className="block text-sm font-medium text-gray-700 mb-1">
                        Academic Year
                      </label>
                      <select
                        id="academicYearId"
                        name="academicYearId"
                        value={formData.academicYearId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 shadow-sm"
                      >
                        <option value="">Select year</option>
                        {academicYears.map(year => (
                          <option key={year.id} value={year.id}>{year.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Campus */}
                    <div>
                      <label htmlFor="campusId" className="block text-sm font-medium text-gray-700 mb-1">
                        Campus
                      </label>
                      <select
                        id="campusId"
                        name="campusId"
                        value={formData.campusId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 shadow-sm"
                      >
                        <option value="">Select campus</option>
                        {campuses.map(campus => (
                          <option key={campus.id} value={campus.id}>{campus.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-10">
              <button
                type="submit"
                disabled={isLoading}
                className={`relative w-full py-4 px-6 bg-gradient-to-r from-green-600 via-teal-500 to-emerald-500 text-white font-medium text-lg rounded-xl hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-green-300 transform transition-all duration-300 overflow-hidden ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'}`}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 opacity-0 hover:opacity-100 animate-shine"></span>
                <span className="flex items-center justify-center">
                  <svg className="mr-2 h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414-1.414l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                  </svg>
                  Review & Share Resource
                </span>
              </button>
              <p className="text-center text-xs text-gray-500 mt-3">By sharing resources, you help fellow students succeed</p>
            </div>
          </form>
        </div>
        
        {/* Info Card */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6 border border-blue-100 transition-all duration-300 hover:shadow-lg hover:border-blue-200">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-1">
              <div className="rounded-full bg-blue-100 p-2 text-blue-600">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-blue-800">Tips for quality uploads</h3>
              <div className="mt-2 text-sm text-gray-600">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                  <li className="flex items-start">
                    <svg className="h-4 w-4 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Provide a clear, descriptive title</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="h-4 w-4 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Add detailed description for better searchability</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="h-4 w-4 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Ensure your Drive link has proper permissions</span>
                  </li>
                  <li className="flex items-start">
                    <svg className="h-4 w-4 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Categorize correctly to help others find your resource</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 