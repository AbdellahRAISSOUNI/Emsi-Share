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

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  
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
  const [modules, setModules] = useState<DropdownOption[]>([]);
  const [semesters, setSemesters] = useState<DropdownOption[]>([]);
  const [academicYears, setAcademicYears] = useState<DropdownOption[]>([]);
  const [campuses, setCampuses] = useState<DropdownOption[]>([]);

  // Load dropdown options from Supabase
  useEffect(() => {
    async function loadOptions() {
      try {
        // Fetch resource types
        const { data: resourceTypesData, error: resourceTypesError } = await supabase
          .from("resource_types")
          .select("id, name");
        
        if (resourceTypesError) throw resourceTypesError;
        setResourceTypes(resourceTypesData);

        // Fetch filieres
        const { data: filieresData, error: filieresError } = await supabase
          .from("filieres")
          .select("id, name");
        
        if (filieresError) throw filieresError;
        setFilieres(filieresData);

        // Fetch semesters
        const { data: semestersData, error: semestersError } = await supabase
          .from("semesters")
          .select("id, name");
        
        if (semestersError) throw semestersError;
        setSemesters(semestersData);

        // Fetch academic years
        const { data: academicYearsData, error: academicYearsError } = await supabase
          .from("academic_years")
          .select("id, year_range");
        
        if (academicYearsError) throw academicYearsError;
        
        // Map the response to match the DropdownOption interface
        const formattedYears = academicYearsData.map(year => ({
          id: year.id,
          name: year.year_range
        }));
        
        setAcademicYears(formattedYears);

        // Fetch campuses
        const { data: campusesData, error: campusesError } = await supabase
          .from("campuses")
          .select("id, name");
        
        if (campusesError) throw campusesError;
        setCampuses(campusesData);
      } catch (error) {
        console.error("Error loading form options:", error);
        setErrorMessage("Failed to load form options. Please try again.");
      }
    }

    loadOptions();
  }, []);

  // Fetch modules when filiere changes
  useEffect(() => {
    async function loadModules() {
      if (!formData.filiereId) {
        setModules([]);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("modules")
          .select("id, name")
          .eq("filiere_id", formData.filiereId);
        
        if (error) throw error;
        setModules(data);
      } catch (error) {
        console.error("Error loading modules:", error);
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

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (!user) {
        throw new Error("You must be logged in to share resources");
      }

      // Validate form data
      if (!formData.title || !formData.resourceTypeId || !formData.driveLink) {
        throw new Error("Please fill in all required fields");
      }

      // Validate Drive link
      if (!isValidDriveLink(formData.driveLink)) {
        throw new Error("Please enter a valid Google Drive, Google Docs, or Google Sheets link");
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

      const { data, error } = await supabase
        .from('resources')
        .insert([resourceData])
        .select();

      if (error) {
        console.error("Supabase error details:", error);
        throw new Error(error.message || "Failed to save resource");
      }

      // Success!
      setSuccessMessage("Resource shared successfully!");
      
      // Reset form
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

      // Redirect to the resource page after a short delay
      setTimeout(() => {
        router.push('/dashboard/files');
      }, 2000);

    } catch (error: any) {
      console.error("Error sharing resource:", error);
      setErrorMessage(error.message || "Failed to share resource. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-b from-green-50 to-green-100 min-h-screen p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-green-800 mb-2">Share Resource</h1>
        <p className="text-gray-600 mb-6">Share Google Drive links to educational materials with your peers</p>

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mb-6">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="E.g., Web Development Course Notes"
            />
          </div>

          {/* Google Drive Link */}
          <div>
            <label htmlFor="driveLink" className="block text-sm font-medium text-gray-700 mb-1">
              Google Drive Link <span className="text-red-500">*</span>
            </label>
            <input
              id="driveLink"
              name="driveLink"
              type="url"
              required
              value={formData.driveLink}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="https://drive.google.com/file/d/..."
            />
            <p className="mt-1 text-sm text-gray-500">
              Enter a Google Drive, Google Docs, or Google Sheets link that allows others to view or download the resource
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="Briefly describe this resource..."
            />
          </div>

          {/* Resource Type */}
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select resource type</option>
              {resourceTypes.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>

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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              disabled={!formData.filiereId}
            >
              <option value="">Select module</option>
              {modules.map(module => (
                <option key={module.id} value={module.id}>{module.name}</option>
              ))}
            </select>
          </div>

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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select semester</option>
              {semesters.map(semester => (
                <option key={semester.id} value={semester.id}>{semester.name}</option>
              ))}
            </select>
          </div>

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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select academic year</option>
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Select campus</option>
              {campuses.map(campus => (
                <option key={campus.id} value={campus.id}>{campus.name}</option>
              ))}
            </select>
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 bg-gradient-to-r from-green-600 to-green-700 text-white font-medium rounded-md hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? 'Sharing...' : 'Share Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 