import React, { useState } from 'react';
import { SectionHeader } from './SectionHeader';
import { LucideIconBrowser } from './LucideIconBrowser';
import ContainersSubsection from '../ContainersSubsection';

interface ShapesSectionProps {
  isExpanded: boolean;
  onToggle: () => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

export const ShapesSection: React.FC<ShapesSectionProps> = ({
  isExpanded,
  onToggle,
  onDragStart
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
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "square")}
                  draggable
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-blue-500">
                    <rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="2" rx="2"/>
                  </svg>
                  <span className="text-gray-700">Quadrado</span>
                </div>

                {/* Elipse */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "ellipse")}
                  draggable
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-green-500">
                    <ellipse cx="10" cy="8" rx="9" ry="7" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Elipse</span>
                </div>

                {/* Círculo - Mantendo da versão original */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "circle")}
                  draggable
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" className="text-purple-500">
                    <circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Círculo</span>
                </div>

                {/* Triângulo */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "triangle")}
                  draggable
                >
                  <svg width="18" height="16" viewBox="0 0 18 16" className="text-orange-500">
                    <polygon points="9,1 17,15 1,15" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Triângulo</span>
                </div>

                {/* Losango */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "diamond")}
                  draggable
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" className="text-red-500">
                    <polygon points="9,1 17,9 9,17 1,9" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Losango</span>
                </div>

                {/* Post-it */}
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "postit")}
                  draggable
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-yellow-500">
                    <rect x="1" y="3" width="15" height="12" fill="currentColor" opacity="0.3" rx="1"/>
                    <path d="M13,3 L16,3 L16,6 L13,3" fill="currentColor" opacity="0.6"/>
                    <rect x="1" y="3" width="15" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" rx="1"/>
                    <line x1="3" y1="7" x2="12" y2="7" stroke="currentColor" strokeWidth="0.5" opacity="0.4"/>
                    <line x1="3" y1="9" x2="10" y2="9" stroke="currentColor" strokeWidth="0.5" opacity="0.4"/>
                    <line x1="3" y1="11" x2="11" y2="11" stroke="currentColor" strokeWidth="0.5" opacity="0.4"/>
                  </svg>
                  <span className="text-gray-700">Post-it</span>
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

          {/* Instruções de Uso */}
          <div>
            <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              💡 Como Usar
            </h4>
            <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
              {activeSubSection === 'basic' && "Arraste as formas básicas para o canvas"}
              {activeSubSection === 'special' && "Busque e arraste ícones do Lucide para o canvas"}
              {activeSubSection === 'containers' && "Arraste containers para organizar e agrupar elementos"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};