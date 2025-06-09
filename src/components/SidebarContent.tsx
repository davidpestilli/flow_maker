// SidebarContent.tsx - Versão Refatorada como Orquestrador
import React, { useState } from "react";
import type { Node, Edge } from "reactflow";
import { SectionHeader } from './sidebar/SectionHeader';
import { FilesSection } from './sidebar/FilesSection';
import { ShapesSection } from './sidebar/ShapesSection';
import { NodeEditingSection } from './sidebar/NodeEditingSection';
import { EdgeEditingSection } from './sidebar/EdgeEditingSection';

interface SidebarContentProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes: Node[];
  selectedEdges: Edge[];
  nodeData: any;
  edgeData: any;
  updateNodeData: (updates: any) => void;
  updateEdgeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
}

const SidebarContent = ({
  selectedNode,
  selectedEdge,
  selectedNodes,
  selectedEdges,
  nodeData,
  edgeData,
  updateNodeData,
  updateEdgeData,
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  fileData,
  publishedFlows = []
}: SidebarContentProps) => {
  // Estados para controlar seções expandidas
  const [expandedSections, setExpandedSections] = useState({
    files: true,     // Arquivos sempre visível inicialmente
    shapes: false,   // Formas fechado por padrão
    editing: false   // Edição fechado por padrão
  });

  // Função para toggle de seções
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Auto-expandir edição quando algo for selecionado
  React.useEffect(() => {
    if (selectedNode || selectedEdge) {
      setExpandedSections(prev => ({
        ...prev,
        editing: true
      }));
    }
  }, [selectedNode, selectedEdge]);

  // Função para drag and drop de formas
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="p-3 space-y-4">
      
      {/* ===== SEÇÃO 1: ARQUIVOS ===== */}
      <FilesSection
        isExpanded={expandedSections.files}
        onToggle={() => toggleSection('files')}
        fileData={fileData}
      />

      {/* ===== SEÇÃO 2: FORMAS ===== */}
      <ShapesSection
        isExpanded={expandedSections.shapes}
        onToggle={() => toggleSection('shapes')}
        onDragStart={onDragStart}
      />

      {/* ===== SEÇÃO 3: EDIÇÃO ===== */}
      <div>
        <SectionHeader
          title={selectedNode ? "Editar Nó" : selectedEdge ? "Editar Conexão" : "Edição"}
          icon="✏️"
          isExpanded={expandedSections.editing}
          onClick={() => toggleSection('editing')}
          badge={selectedNode || selectedEdge ? "Ativo" : null}
        />
        
        {expandedSections.editing && (
          <div className="mt-3 pl-4 pr-2 border-l-2 border-blue-100">
            
            {/* ESTADO: NÓ SELECIONADO */}
            {selectedNode && (
              <NodeEditingSection
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                selectedNodes={selectedNodes}
                selectedEdges={selectedEdges}
                nodeData={nodeData}
                updateNodeData={updateNodeData}
                globalTemplate={globalTemplate}
                showTemplateSuccess={showTemplateSuccess}
                onCopyNodeTemplate={onCopyNodeTemplate}
                onCopyEdgeTemplate={onCopyEdgeTemplate}
                onApplyNodeTemplate={onApplyNodeTemplate}
                onApplyEdgeTemplate={onApplyEdgeTemplate}
                onClearTemplate={onClearTemplate}
                currentEdgeData={edgeData}
                publishedFlows={publishedFlows}
              />
            )}

            {/* ESTADO: EDGE SELECIONADO */}
            {selectedEdge && !selectedNode && (
              <EdgeEditingSection
                selectedEdge={selectedEdge}
                selectedNode={selectedNode}
                selectedNodes={selectedNodes}
                selectedEdges={selectedEdges}
                edgeData={edgeData}
                updateEdgeData={updateEdgeData}
                globalTemplate={globalTemplate}
                showTemplateSuccess={showTemplateSuccess}
                onCopyNodeTemplate={onCopyNodeTemplate}
                onCopyEdgeTemplate={onCopyEdgeTemplate}
                onApplyNodeTemplate={onApplyNodeTemplate}
                onApplyEdgeTemplate={onApplyEdgeTemplate}
                onClearTemplate={onClearTemplate}
                currentNodeData={nodeData}
              />
            )}

            {/* ESTADO VAZIO */}
            {!selectedNode && !selectedEdge && (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">🎨</div>
                <p className="text-sm text-gray-500 mb-2">
                  Selecione um elemento para editá-lo
                </p>
                <p className="text-xs text-gray-400">
                  Clique em um nó ou conexão para ver as opções de personalização
                </p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default SidebarContent;