import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserInfo, LoginButton } from './auth';

interface NavbarProps {
  activeTab: 'creator' | 'publisher' | 'htmldocument';
  onTabChange: (tab: 'creator' | 'publisher' | 'htmldocument') => void;
}

const Navbar = ({ activeTab, onTabChange }: NavbarProps) => {
  const { user, loading } = useAuth();

  return (
    <nav className="w-full bg-gray-800 text-white shadow-md">
      <div className="px-6 py-3 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Flow Creator</h1>
          
          <div className="flex items-center space-x-4">
            {!loading && (
              user ? (
                <UserInfo />
              ) : (
                <LoginButton />
              )
            )}
          </div>
        </div>
      </div>
      
      <div className="px-6">
        <div className="flex space-x-0">
          <button
            onClick={() => onTabChange('creator')}
            className={`px-4 py-3 font-medium text-sm transition-all duration-200 border-b-2 ${
              activeTab === 'creator'
                ? 'text-white border-blue-400 bg-gray-700/50'
                : 'text-gray-300 border-transparent hover:text-white hover:bg-gray-700/30'
            }`}
          >
            🎨 FlowStudio
          </button>
          
          <button
            onClick={() => onTabChange('htmldocument')}
            className={`px-4 py-3 font-medium text-sm transition-all duration-200 border-b-2 ${
              activeTab === 'htmldocument'
                ? 'text-white border-blue-400 bg-gray-700/50'
                : 'text-gray-300 border-transparent hover:text-white hover:bg-gray-700/30'
            }`}
          >
            📝 DocumentStudio
          </button>
          
          <button
            onClick={() => onTabChange('publisher')}
            className={`px-4 py-3 font-medium text-sm transition-all duration-200 border-b-2 ${
              activeTab === 'publisher'
                ? 'text-white border-blue-400 bg-gray-700/50'
                : 'text-gray-300 border-transparent hover:text-white hover:bg-gray-700/30'
            }`}
          >
            📤 Publisher
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;