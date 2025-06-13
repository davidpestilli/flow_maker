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
    publishMessage?: string; // ATUALIZADO: campo obrigatório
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
            💾 Salvar e Publicar
          </h4>
          <button
            onClick={fileData.handlePublishFlow}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <span>💾</span>
            <span>Salvar e Publicar</span>
          </button>
          
          {fileData.showPublishSuccess && (
            <div className={`mt-2 p-2 border rounded text-xs text-center ${
              fileData.publishMessage?.includes('não foi possível salvar') || 
              fileData.publishMessage?.includes('erro ao salvar')
                ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                : 'bg-green-50 border-green-200 text-green-700'
            }`}>
              {fileData.publishMessage?.includes('não foi possível salvar') || 
               fileData.publishMessage?.includes('erro ao salvar') ? '⚠️' : '✅'} 
              {fileData.publishMessage || 'Fluxograma salvo e publicado com sucesso!'}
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