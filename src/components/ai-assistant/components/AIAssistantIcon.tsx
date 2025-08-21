// ai-assistant/components/AIAssistantIcon.tsx
import React from 'react';
import { Brain } from 'lucide-react';

interface AIAssistantIconProps {
  isOpen: boolean;
  onOpen: () => void;
}

export const AIAssistantIcon: React.FC<AIAssistantIconProps> = ({ isOpen, onOpen }) => {
  // Temporariamente oculto
  return null;
  
  if (isOpen) return null;

  return (
    <div 
      className="fixed bottom-4 left-4 z-50 cursor-pointer group"
      onClick={onOpen}
    >
      <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
        <Brain size={24} className="group-hover:animate-pulse" />
      </div>
      <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          🤖 Assistente IA (OpenAI)
        </div>
      </div>
    </div>
  );
};