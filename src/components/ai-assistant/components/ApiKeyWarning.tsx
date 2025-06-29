// ai-assistant/components/ApiKeyWarning.tsx
import React from 'react';

interface ApiKeyWarningProps {
  hasOpenAIKey: boolean;
}

export const ApiKeyWarning: React.FC<ApiKeyWarningProps> = ({ hasOpenAIKey }) => {
  if (hasOpenAIKey) return null;

  return (
    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
      <div className="flex items-center space-x-2">
        <span className="text-yellow-600">⚠️</span>
        <span className="text-sm text-yellow-800">
          Configure VITE_OPENAI_API_KEY no arquivo .env
        </span>
      </div>
    </div>
  );
};