// components/sidebar/SectionHeader.tsx
import React from 'react';

interface SectionHeaderProps {
  title: string;
  icon: string;
  isExpanded: boolean;
  onClick: () => void;
  badge?: string | null;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ 
  title, 
  icon, 
  isExpanded, 
  onClick, 
  badge = null 
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between p-3 text-left transition-all duration-200 rounded-lg ${
      isExpanded 
        ? 'bg-blue-50 text-blue-700 border border-blue-200' 
        : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
    }`}
  >
    <div className="flex items-center space-x-2">
      <span className="text-lg">{icon}</span>
      <span className="font-semibold text-sm">{title}</span>
      {badge && (
        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
          {badge}
        </span>
      )}
    </div>
    <span className={`text-sm transition-transform duration-200 ${
      isExpanded ? 'rotate-180' : 'rotate-0'
    }`}>
      ▼
    </span>
  </button>
);