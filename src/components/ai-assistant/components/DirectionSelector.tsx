// ai-assistant/components/DirectionSelector.tsx
import React from 'react';

interface DirectionSelectorProps {
  direction: 'horizontal' | 'vertical';
  onDirectionChange: (direction: 'horizontal' | 'vertical') => void;
  isGenerating: boolean;
}

export const DirectionSelector: React.FC<DirectionSelectorProps> = ({
  direction,
  onDirectionChange,
  isGenerating
}) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        🧭 Orientação do Fluxograma:
      </label>
      <div className="flex space-x-2">
        <button
          onClick={() => onDirectionChange('horizontal')}
          className={`flex-1 p-2 text-sm rounded-lg border transition-colors ${
            direction === 'horizontal'
              ? 'bg-green-50 border-green-500 text-green-700'
              : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
          }`}
          disabled={isGenerating}
        >
          ↔️ Horizontal
        </button>
        <button
          onClick={() => onDirectionChange('vertical')}
          className={`flex-1 p-2 text-sm rounded-lg border transition-colors ${
            direction === 'vertical'
              ? 'bg-green-50 border-green-500 text-green-700'
              : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
          }`}
          disabled={isGenerating}
        >
          ↕️ Vertical
        </button>
      </div>
      <div className="mt-2 text-xs text-gray-500">
        {direction === 'horizontal' 
          ? '📌 Fluxograma gerado da esquerda para direita'
          : '📌 Fluxograma gerado de cima para baixo'
        }
      </div>
    </div>
  );
};