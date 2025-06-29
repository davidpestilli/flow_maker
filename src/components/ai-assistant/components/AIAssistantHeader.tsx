// ai-assistant/components/AIAssistantHeader.tsx
import React from 'react';
import { Brain, Loader, Clock, X } from 'lucide-react';
import { formatTime } from '../utils/timeFormatter';

interface AIAssistantHeaderProps {
  isGenerating: boolean;
  elapsedTime: number;
  onClose: () => void;
}

export const AIAssistantHeader: React.FC<AIAssistantHeaderProps> = ({
  isGenerating,
  elapsedTime,
  onClose
}) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-t-lg">
      <div className="flex items-center space-x-2">
        <Brain size={20} />
        <h3 className="font-semibold">Assistente IA</h3>
        {isGenerating && (
          <>
            <Loader size={16} className="animate-spin" />
            <div className="flex items-center space-x-1 text-xs bg-white/20 px-2 py-1 rounded">
              <Clock size={12} />
              <span>{formatTime(elapsedTime)}</span>
            </div>
          </>
        )}
      </div>
      <button
        onClick={onClose}
        className="text-white hover:text-gray-200 transition-colors"
        disabled={isGenerating}
      >
        <X size={20} />
      </button>
    </div>
  );
};