// ai-assistant/components/CreateButton.tsx
import React from 'react';
import { Loader, Brain } from 'lucide-react';

interface CreateButtonProps {
  prompt: string;
  isGenerating: boolean;
  hasOpenAIKey: boolean;
  onCreateFlowchart: () => void;
}

export const CreateButton: React.FC<CreateButtonProps> = ({
  prompt,
  isGenerating,
  hasOpenAIKey,
  onCreateFlowchart
}) => {
  return (
    <button
      onClick={onCreateFlowchart}
      disabled={!prompt.trim() || isGenerating || !hasOpenAIKey}
      className={`w-full flex items-center justify-center space-x-2 p-3 rounded-lg font-medium transition-colors ${
        prompt.trim() && !isGenerating && hasOpenAIKey
          ? 'bg-gradient-to-r from-green-500 to-blue-600 text-white hover:from-green-600 hover:to-blue-700'
          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
      }`}
    >
      {isGenerating ? (
        <>
          <Loader size={16} className="animate-spin" />
          <span>Gerando com OpenAI...</span>
        </>
      ) : (
        <>
          <Brain size={16} />
          <span>Criar com OpenAI GPT-4</span>
        </>
      )}
    </button>
  );
};