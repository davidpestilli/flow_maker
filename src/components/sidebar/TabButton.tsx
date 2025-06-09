// components/sidebar/TabButton.tsx
import React from 'react';

interface TabButtonProps {
  id: string;
  label: string;
  icon: string;
  isActive: boolean;
  onClick: (id: string) => void;
}

export const TabButton: React.FC<TabButtonProps> = ({ id, label, icon, isActive, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`py-2 px-3 text-xs font-medium border-b-2 transition-colors ${
      isActive
        ? 'border-blue-500 text-blue-600 bg-blue-50'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
    }`}
  >
    <span className="mr-1">{icon}</span>
    {label}
  </button>
);