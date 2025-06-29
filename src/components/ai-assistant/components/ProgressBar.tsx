// ai-assistant/components/ProgressBar.tsx
import React from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '../utils/timeFormatter';
import { getStepMessage } from '../utils/stepMessages';
import type { Schema } from '../types/aiAssistantTypes';

interface ProgressBarProps {
  isGenerating: boolean;
  progress: number;
  currentStep: string;
  elapsedTime: number;
  schema: Schema | null;
  onCancel: () => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  isGenerating,
  progress,
  currentStep,
  elapsedTime,
  schema,
  onCancel
}) => {
  if (!isGenerating) return null;

  return (
    <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-green-800">
          {getStepMessage(currentStep)}
        </span>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-green-600">{progress}%</span>
          <div className="flex items-center space-x-1 text-xs text-green-600">
            <Clock size={10} />
            <span>{formatTime(elapsedTime)}</span>
          </div>
        </div>
      </div>
      <div className="w-full bg-green-200 rounded-full h-2">
        <div 
          className="bg-green-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      {schema && (
        <div className="mt-2 text-xs text-green-700">
          📋 {schema.title} ({schema.direction})
        </div>
      )}
      <button
        onClick={onCancel}
        className="mt-2 text-xs text-red-600 hover:text-red-800 transition-colors"
      >
        🛑 Cancelar
      </button>
    </div>
  );
};