// ai-assistant/components/PromptInput.tsx
import React, { useRef } from 'react';
import { useTextareaResize } from '../hooks/useTextareaResize';

interface PromptInputProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
  isGenerating: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({
  prompt,
  onPromptChange,
  isGenerating
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null!);
  useTextareaResize(textareaRef, prompt);

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        📝 Descreva o fluxograma desejado:
      </label>
      <textarea
        ref={textareaRef}
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        placeholder="Ex: Processo de divórcio consensual com partilha de bens e guarda compartilhada..."
        className="w-full min-h-[80px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
        rows={3}
        disabled={isGenerating}
      />
      <div className="mt-1 text-xs text-gray-500">
        💡 Seja específico sobre as etapas e decisões do processo
      </div>
    </div>
  );
};