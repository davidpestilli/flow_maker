// ai-assistant/components/ErrorAlert.tsx
import React from 'react';

interface ErrorAlertProps {
  error: string | null;
  isGenerating: boolean;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, isGenerating }) => {
  if (!error || isGenerating) return null;

  return (
    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
      <div className="flex items-center space-x-2">
        <span className="text-red-600">❌</span>
        <span className="text-sm text-red-800">
          Erro: {error}
        </span>
      </div>
    </div>
  );
};