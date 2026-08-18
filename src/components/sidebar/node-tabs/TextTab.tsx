// components/sidebar/node-tabs/TextTab.tsx
import React from 'react';
import { ColorPalette } from '../ColorPalette';

interface TextTabProps {
  nodeData: any;
  updateNodeData: (updates: any) => void;
}

const commonIcons = ["📊", "💡", "⚙️", "📈", "🎯", "✓", "⚠️", "🚀", "📋", "🔄", "⭐", "🔒", "📁", "🌐", "💬", "📞"];

export const TextTab: React.FC<TextTabProps> = ({ nodeData, updateNodeData }) => (
  <div className="space-y-4">
    {/* Campo de Texto */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Texto
      </label>
      <textarea
        value={nodeData.text}
        onChange={(e) => updateNodeData({ text: e.target.value })}
        rows={3}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y min-h-[4.5rem]"
        placeholder="Digite o texto..."
      />
      <p className="text-xs text-gray-500 mt-1">
        Enter: nova linha no nó. Ao editar no canvas, Ctrl+Enter salva.
      </p>
    </div>

    {/* Ícone/Emoji */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Ícone/Emoji
      </label>
      <div className="grid grid-cols-8 gap-1 mb-2">
        {commonIcons.map((icon) => (
          <button
            key={icon}
            onClick={() => updateNodeData({ selectedIcon: icon })}
            className={`p-1 text-sm border rounded hover:bg-gray-50 ${
              nodeData.selectedIcon === icon ? 'bg-blue-100 border-blue-400' : 'border-gray-300'
            }`}
          >
            {icon}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={nodeData.selectedIcon}
        onChange={(e) => updateNodeData({ selectedIcon: e.target.value })}
        placeholder="Ou digite um emoji/ícone"
        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
      />
    </div>

    {/* Cor do Texto */}
    <ColorPalette 
      currentColor={nodeData.textColor}
      onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ textColor: e.target.value })}
      label="Cor do Texto"
    />

    {/* Tamanho da Fonte */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Tamanho da Fonte: {nodeData.fontSize}px
      </label>
      <input
        type="range"
        min="10"
        max="24"
        value={nodeData.fontSize}
        onChange={(e) => updateNodeData({ fontSize: parseInt(e.target.value) })}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
    </div>

    {/* Família da Fonte */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Família da Fonte
      </label>
      <select
        value={nodeData.fontFamily}
        onChange={(e) => updateNodeData({ fontFamily: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
      >
        <option value="Inter">Inter</option>
        <option value="Arial">Arial</option>
        <option value="Helvetica">Helvetica</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
        <option value="Georgia">Georgia</option>
      </select>
    </div>

    {/* Alinhamento do Texto */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Alinhamento do Texto
      </label>
      <div className="flex gap-1">
        {[
          { value: "left", icon: "⬅️", label: "Esquerda" },
          { value: "center", icon: "⬌", label: "Centro" },
          { value: "right", icon: "➡️", label: "Direita" }
        ].map((align) => (
          <button
            key={align.value}
            onClick={() => updateNodeData({ textAlign: align.value })}
            className={`flex-1 px-2 py-2 text-xs border rounded transition-colors ${
              nodeData.textAlign === align.value 
                ? 'bg-blue-500 text-white border-blue-500' 
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
            title={align.label}
          >
            {align.icon}
          </button>
        ))}
      </div>
    </div>

    {/* Formatação de Texto */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Formatação
      </label>
      <div className="flex gap-2">
        <button
          onClick={() => updateNodeData({ isBold: !nodeData.isBold })}
          className={`px-3 py-2 text-sm font-bold border rounded transition-colors ${
            nodeData.isBold 
              ? 'bg-blue-500 text-white border-blue-500' 
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
          title="Negrito"
        >
          <strong>B</strong>
        </button>
        <button
          onClick={() => updateNodeData({ isItalic: !nodeData.isItalic })}
          className={`px-3 py-2 text-sm italic border rounded transition-colors ${
            nodeData.isItalic 
              ? 'bg-blue-500 text-white border-blue-500' 
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
          title="Itálico"
        >
          <em>I</em>
        </button>
        <button
          onClick={() => updateNodeData({ isStrikethrough: !nodeData.isStrikethrough })}
          className={`px-3 py-2 text-sm border rounded transition-colors ${
            nodeData.isStrikethrough 
              ? 'bg-blue-500 text-white border-blue-500' 
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
          title="Sublinhado"
        >
          <span style={{ textDecoration: 'underline' }}>U</span>
        </button>
      </div>
    </div>
  </div>
);