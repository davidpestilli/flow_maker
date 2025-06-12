// components/sidebar/node-tabs/StyleTab.tsx
import React from 'react';
import { ColorPalette } from '../ColorPalette';

interface StyleTabProps {
  nodeData: any;
  updateNodeData: (updates: any) => void;
}

const nodePresets = [
  { name: "Processo", bg: "#3b82f6", border: "#1d4ed8", text: "#ffffff" },
  { name: "Decisão", bg: "#f59e0b", border: "#d97706", text: "#ffffff" },
  { name: "Início/Fim", bg: "#10b981", border: "#059669", text: "#ffffff" },
  { name: "Dados", bg: "#8b5cf6", border: "#7c3aed", text: "#ffffff" },
  { name: "Documento", bg: "#ef4444", border: "#dc2626", text: "#ffffff" },
  { name: "Banco de Dados", bg: "#06b6d4", border: "#0891b2", text: "#ffffff" },
];

export const StyleTab: React.FC<StyleTabProps> = ({ nodeData, updateNodeData }) => {
  const applyPreset = (preset: any) => {
    updateNodeData({
      backgroundColor: preset.bg,
      borderColor: preset.border,
      textColor: preset.text,
    });
  };

  return (
    <div className="space-y-4">
      {/* Templates Rápidos */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Templates Rápidos
        </label>
        <div className="grid grid-cols-2 gap-2">
          {nodePresets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="p-2 text-xs border rounded hover:opacity-80 transition-opacity"
              style={{ 
                backgroundColor: preset.bg, 
                borderColor: preset.border,
                color: preset.text 
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Cor de Fundo */}
      <ColorPalette 
        currentColor={nodeData.backgroundColor}
        onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ backgroundColor: e.target.value })}
        label="Cor de Fundo"
      />

      {/* Cor da Borda */}
      <ColorPalette 
        currentColor={nodeData.borderColor}
        onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ borderColor: e.target.value })}
        label="Cor da Borda"
      />

      {/* Espessura da Borda */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Espessura da Borda: {nodeData.borderWidth}px
        </label>
        <input
          type="range"
          min="0"
          max="6"
          value={nodeData.borderWidth}
          onChange={(e) => updateNodeData({ borderWidth: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      {/* Arredondamento */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Arredondamento: {nodeData.borderRadius}px
        </label>
        <input
          type="range"
          min="0"
          max="20"
          value={nodeData.borderRadius}
          onChange={(e) => updateNodeData({ borderRadius: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      {/* Preview do Nó */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Preview
        </label>
        <div className="bg-gray-50 p-4 border rounded-md flex items-center justify-center">
        <div
          style={{
            backgroundColor: nodeData.backgroundColor,
            borderColor: nodeData.borderColor,
            borderWidth: `${nodeData.borderWidth}px`,
            borderStyle: 'solid',
            // CORREÇÃO: Diferenciação entre circle e ellipse
            borderRadius: nodeData.label === 'circle' ? '50%' : 
                          nodeData.label === 'ellipse' ? '50% / 30%' : // Elipse: 50% horizontal, 30% vertical
                          `${nodeData.borderRadius}px`,
            color: nodeData.textColor,
            fontSize: `${nodeData.fontSize}px`,
            fontFamily: nodeData.fontFamily,
            fontWeight: nodeData.isBold ? 'bold' : 'normal',
            fontStyle: nodeData.isItalic ? 'italic' : 'normal',
            textDecoration: nodeData.isStrikethrough ? 'underline' : 'none',
            padding: `${Math.round(nodeData.padding / 2)}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            // CORREÇÃO: Dimensões diferentes para elipse
            minWidth: nodeData.label === 'ellipse' ? '120px' : '80px',
            minHeight: nodeData.label === 'ellipse' ? '60px' : '40px',
            maxWidth: nodeData.label === 'ellipse' ? '160px' : '120px',
            // CORREÇÃO: Proporção para elipse
            width: nodeData.label === 'ellipse' ? '140px' : undefined,
            height: nodeData.label === 'ellipse' ? '70px' : undefined,
            textAlign: 'center',
            wordBreak: 'break-word',
            boxShadow: nodeData.hasShadow ? 
              `0 2px 4px rgba(0, 0, 0, ${nodeData.shadowOpacity})` : 'none',
            opacity: nodeData.nodeOpacity,
            // Ajuste para triângulo (mantém como estava)
            ...(nodeData.label === 'triangle' && {
              clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
              borderRadius: 0,
              minHeight: '60px'
            })
          }}
        >
          <span>
            {nodeData.selectedIcon && (
              <span style={{ marginRight: nodeData.selectedIcon ? '8px' : '0' }}>
                {nodeData.selectedIcon}
              </span>
            )}
            {nodeData.text || 'Texto'}
          </span>
        </div>
        </div>
        
        <div className="text-xs text-gray-500 mt-2 text-center">
          Forma: {nodeData.label} • Opacidade: {Math.round(nodeData.nodeOpacity * 100)}%
        </div>
      </div>
    </div>
  );
};
