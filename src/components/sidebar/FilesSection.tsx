// components/sidebar/FilesSection.tsx
import React from 'react';
import { SectionHeader } from './SectionHeader';
import type { Node, Edge } from "reactflow";

interface FilesSectionProps {
  isExpanded: boolean;
  onToggle: () => void;
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
}

export const FilesSection: React.FC<FilesSectionProps> = ({
  isExpanded,
  onToggle,
  fileData
}) => (
  <div>
    <SectionHeader
      title="Arquivos"
      icon="📁"
      isExpanded={isExpanded}
      onClick={onToggle}
      badge={`${fileData.nodes.length + fileData.edges.length}`}
    />
    
    {isExpanded && (
      <div className="mt-3 pl-4 pr-2 space-y-3 border-l-2 border-blue-100">
        {/* Subseção: Nome do Fluxograma */}
        <div>
          <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            📝 Identificação
          </h4>
          <input
            type="text"
            value={fileData.localFlowTitle}
            onChange={fileData.handleFlowTitleChange}
            placeholder="Digite o nome do fluxograma..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Subseção: Publicação */}
        <div>
          <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            📤 Publicação
          </h4>
          <button
            onClick={fileData.handlePublishFlow}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <span>📤</span>
            <span>Publicar Fluxograma</span>
          </button>
          
          {fileData.showPublishSuccess && (
            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 text-center">
              ✅ Fluxograma publicado com sucesso!
            </div>
          )}
        </div>

        {/* Subseção: Status */}
        <div>
          <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            📊 Status
          </h4>
          <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-2 rounded">
            <p><strong>Elementos:</strong> {fileData.nodes.length} nó(s), {fileData.edges.length} conexão(ões)</p>
            <p><strong>Nome:</strong> {fileData.localFlowTitle.trim() || "Sem nome"}</p>
          </div>
        </div>
      </div>
    )}
  </div>
);