// ===== ARQUIVO 5: PainelResumo/ColorTemplatesComponent.tsx =====
// Templates de cores predefinidos
import React from 'react';

interface ColorTemplatesProps {
  onApplyTemplate: (templateType: 'neutral' | 'colorful' | 'minimal') => void;
}

export const ColorTemplates: React.FC<ColorTemplatesProps> = ({
  onApplyTemplate
}) => {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        🎨 Templates de Cores
      </h3>
      
      <div className="space-y-3">
        {/* Template Neutro */}
        <button
          onClick={() => onApplyTemplate('neutral')}
          className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f1f5f9' }} />
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#e2e8f0' }} />
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#cbd5e1' }} />
            </div>
            <div>
              <div className="text-sm font-medium">Template Neutro</div>
              <div className="text-xs text-gray-500">Tons de cinza suaves</div>
            </div>
          </div>
        </button>

        {/* Template Colorido */}
        <button
          onClick={() => onApplyTemplate('colorful')}
          className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#fef3c7' }} />
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dbeafe' }} />
              <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dcfce7' }} />
            </div>
            <div>
              <div className="text-sm font-medium">Template Colorido</div>
              <div className="text-xs text-gray-500">Amarelo, azul e verde</div>
            </div>
          </div>
        </button>

        {/* Template Minimalista */}
        <button
          onClick={() => onApplyTemplate('minimal')}
          className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
              <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
              <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
            </div>
            <div>
              <div className="text-sm font-medium">Template Minimalista</div>
              <div className="text-xs text-gray-500">Fundo branco, bordas sutis</div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
