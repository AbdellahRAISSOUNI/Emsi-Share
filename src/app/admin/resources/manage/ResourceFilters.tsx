'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface FilterProps {
  filters: {
    resource_type_id: string;
  };
  onFilterChange: (newFilters: any) => void;
  onSearch: (term: string) => void;
  searchTerm: string;
  setViewMode: (mode: 'list' | 'grid') => void;
  viewMode: 'list' | 'grid';
  resourceTypes: { id: string, name: string }[];
  sortField: string;
  sortDirection: 'asc' | 'desc';
  onSortFieldChange: (field: string) => void;
  onSortDirectionChange: (direction: 'asc' | 'desc') => void;
  showStats: boolean;
  onToggleStats: () => void;
}

export default function ResourceFilters({
  filters,
  onFilterChange,
  onSearch,
  searchTerm,
  setViewMode,
  viewMode,
  resourceTypes,
  sortField,
  sortDirection,
  onSortFieldChange,
  onSortDirectionChange,
  showStats,
  onToggleStats,
}: FilterProps) {
  // Reset all filters
  const resetFilters = () => {
    onSearch('');
    onFilterChange({ resource_type_id: '' });
    onSortFieldChange('title');
    onSortDirectionChange('asc');
  };

  return (
    <div>
      {/* Header with Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4 mb-4 md:mb-6">
        <div className="flex-1">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">
            Resource Management
          </h1>
          <p className="text-gray-400">
            Manage resources, files and links shared on the platform
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-10 w-full px-4 py-2 md:py-2.5 bg-gray-800/50 border border-gray-700 rounded-lg md:rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
          />
        </div>
        
        {/* View Toggles */}
        <div className="flex items-center space-x-2 mt-3 sm:mt-0">
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
            aria-label="List view"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
            aria-label="Grid view"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 bg-gray-800/50 p-3 md:p-4 rounded-lg md:rounded-xl border border-gray-700/50 mb-4 md:mb-6">
        <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full">
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <select
              id="filter-resource-type"
              value={filters.resource_type_id}
              onChange={(e) => onFilterChange({ ...filters, resource_type_id: e.target.value })}
              className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            >
              <option value="">All Types</option>
              {resourceTypes.map((type) => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
            
            <select
              id="sort-field"
              value={sortField}
              onChange={(e) => onSortFieldChange(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            >
              <option value="title">Sort by Title</option>
              <option value="created_at">Sort by Date</option>
              <option value="views_count">Sort by Views</option>
              <option value="likes_count">Sort by Likes</option>
            </select>
            
            <select
              id="sort-direction"
              value={sortDirection}
              onChange={(e) => onSortDirectionChange(e.target.value as 'asc' | 'desc')}
              className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            >
              <option value="asc">↑ Ascending</option>
              <option value="desc">↓ Descending</option>
            </select>
          </div>
          
          <div className="ml-auto flex mt-2 md:mt-0">
            <button 
              onClick={resetFilters}
              className="px-2 md:px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-xs md:text-sm flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Reset
            </button>
            
            <button
              onClick={onToggleStats}
              className="px-2 md:px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-xs md:text-sm ml-2 flex items-center"
            >
              {showStats ? 'Hide Stats' : 'Show Stats'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 