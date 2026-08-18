import React, { useState } from 'react';
import { SectionHeader } from './SectionHeader';
import { LucideIconBrowser } from './LucideIconBrowser';
import ContainersSubsection from '../ContainersSubsection';

interface ShapesSectionProps {
  isExpanded: boolean;
  onToggle: () => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
  onShapeClick?: (nodeType: string) => void; // NOVO: adicionar forma com clique
}

export const ShapesSection: React.FC<ShapesSectionProps> = ({
  isExpanded,
  onToggle,
  onDragStart,
  onShapeClick // NOVO
}) => {
  // Adicionando 'containers' às opções de subseção
  const [activeSubSection, setActiveSubSection] = useState<'basic' | 'special' | 'containers'>('basic');

  return (
    <div>
      <SectionHeader
        title="Formas"
        icon="🎨"
        isExpanded={isExpanded}
        onClick={onToggle}
        badge="∞" // Infinito para indicar os muitos ícones disponíveis
      />
      
      {isExpanded && (
        <div className="mt-3 pl-4 pr-2 space-y-3 border-l-2 border-blue-100">
          
          {/* Toggle entre seções - Agora com 3 abas */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveSubSection('basic')}
              className={`flex-1 py-2 px-2 text-xs font-medium rounded-md transition-colors ${
                activeSubSection === 'basic'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              🔧 Básica
            </button>
            <button
              onClick={() => setActiveSubSection('special')}
              className={`flex-1 py-2 px-2 text-xs font-medium rounded-md transition-colors ${
                activeSubSection === 'special'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ✨ Especiais
            </button>
            <button
              onClick={() => setActiveSubSection('containers')}
              className={`flex-1 py-2 px-2 text-xs font-medium rounded-md transition-colors ${
                activeSubSection === 'containers'
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              📦 Containers
            </button>
          </div>

          {/* Seção Básica - Mantendo TODAS as formas da versão original */}
          {activeSubSection === 'basic' && (
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                🔧 Formas Básicas
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {/* Quadrado */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("square")}
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-blue-500">
                    <rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="2" rx="2"/>
                  </svg>
                  <span className="text-gray-700">Quadrado</span>
                </div>

                {/* Elipse */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-green-50 hover:border-green-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("ellipse")}
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-green-500">
                    <ellipse cx="10" cy="8" rx="9" ry="7" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Elipse</span>
                </div>

                {/* Círculo - Mantendo da versão original */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("circle")}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" className="text-purple-500">
                    <circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Círculo</span>
                </div>

                {/* Triângulo */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-orange-50 hover:border-orange-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("triangle")}
                >
                  <svg width="18" height="16" viewBox="0 0 18 16" className="text-orange-500">
                    <polygon points="9,1 17,15 1,15" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Triângulo</span>
                </div>

                {/* Losango */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-red-50 hover:border-red-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("diamond")}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" className="text-red-500">
                    <polygon points="9,1 17,9 9,17 1,9" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Losango</span>
                </div>

                {/* Paralelogramo */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-yellow-50 hover:border-yellow-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("parallelogram")}
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-yellow-500">
                    <polygon points="3,1 19,1 17,15 1,15" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Paralelogramo</span>
                </div>

                {/* Caixa de Texto */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("textBox")}
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-indigo-500">
                    <rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3,3" rx="2" opacity="0.35"/>
                    <text x="10" y="9" textAnchor="middle" fontSize="8" fill="currentColor">T</text>
                  </svg>
                  <span className="text-gray-700">Caixa Texto</span>
                </div>

                {/* Caixa de Texto Pontilhada */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-colors text-xs flex flex-col items-center space-y-1"
                  onClick={() => onShapeClick?.("textBoxDotted")}
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-indigo-600">
                    <rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,3" rx="2"/>
                    <text x="10" y="9" textAnchor="middle" fontSize="8" fill="currentColor">T</text>
                  </svg>
                  <span className="text-gray-700">Caixa Texto Pontilhada</span>
                </div>
              </div>
            </div>
          )}

          {/* Seção Especiais - Navegador de Ícones Lucide */}
          {activeSubSection === 'special' && (
            <LucideIconBrowser onDragStart={onDragStart} />
          )}

          {/* NOVA SEÇÃO - Containers */}
          {activeSubSection === 'containers' && (
            <ContainersSubsection onDragStart={onDragStart} />
          )}

        </div>
      )}
    </div>
  );
};