// SidebarContent.tsx - Arquivo Orquestrador Corrigido
import React from "react";
import type { Node, Edge } from "reactflow";

// Importar componentes externos necessários
import { SectionHeader } from './sidebar/SectionHeader';
import { FilesSection } from './sidebar/FilesSection';
import { ShapesSection } from './sidebar/ShapesSection';

// Importar funções e lógica refatorada
import { 
  useSidebarState,
  useContainerLogic,
  renderContainerSection,
  renderNodeSection,
  renderEdgeSection,
  renderEmptySection
} from './PainelResumo';

// Interface mantida exatamente igual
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

const SidebarContent = (props: SidebarContentProps) => {
  // Usar hooks refatorados para gerenciar estado
  const {
    expandedSections,
    expandedNodeGroups,
    expandedContainerGroups,
    expandedEdgeGroups,
    toggleSection,
    toggleNodeGroup,
    toggleContainerGroup,
    toggleEdgeGroup
  } = useSidebarState(props.selectedNode, props.selectedEdge);

  // Usar lógica de container refatorada
  const {
    isContainerSelected,
    updateContainerData,
    onDragStart
  } = useContainerLogic(props.selectedNode, props.updateNodeData);

  // Preparar props comuns para renderização com tipos corretos
  const commonProps = {
    selectedNode: props.selectedNode,
    selectedEdge: props.selectedEdge,
    selectedNodes: props.selectedNodes,
    selectedEdges: props.selectedEdges,
    nodeData: props.nodeData,
    edgeData: props.edgeData,
    updateNodeData: props.updateNodeData,
    updateEdgeData: props.updateEdgeData,
    globalTemplate: props.globalTemplate,
    showTemplateSuccess: props.showTemplateSuccess,
    onCopyNodeTemplate: props.onCopyNodeTemplate,
    onCopyEdgeTemplate: props.onCopyEdgeTemplate,
    onApplyNodeTemplate: props.onApplyNodeTemplate,
    onApplyEdgeTemplate: props.onApplyEdgeTemplate,
    onClearTemplate: props.onClearTemplate,
    expandedSections,
    expandedNodeGroups,
    expandedContainerGroups,
    expandedEdgeGroups,
    toggleSection: (section: string) => toggleSection(section as keyof typeof expandedSections),
    toggleNodeGroup: (group: string) => toggleNodeGroup(group as keyof typeof expandedNodeGroups),
    toggleContainerGroup: (group: string) => toggleContainerGroup(group as keyof typeof expandedContainerGroups),
    toggleEdgeGroup: (group: string) => toggleEdgeGroup(group as keyof typeof expandedEdgeGroups),
    isContainerSelected: !!isContainerSelected,
    updateContainerData,
    onDragStart,
    publishedFlows: props.publishedFlows
  };

  return (
    <div className="p-3 space-y-4">
      
      {/* ===== SEÇÃO 1: ARQUIVOS ===== */}
      <FilesSection
        isExpanded={expandedSections.files}
        onToggle={() => toggleSection('files')}
        fileData={props.fileData}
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
          title={
            props.selectedNode 
              ? (isContainerSelected ? "Editar Container" : "Editar Nó")
              : props.selectedEdge 
                ? "Editar Conexão" 
                : "Edição"
          }
          icon="✏️"
          isExpanded={expandedSections.editing}
          onClick={() => toggleSection('editing')}
          badge={props.selectedNode || props.selectedEdge ? "Ativo" : null}
        />
        
        {expandedSections.editing && (
          <div className="mt-3 pl-4 pr-2 border-l-2 border-blue-100">
            
            {/* ===== CONTAINER SELECIONADO ===== */}
            {isContainerSelected && renderContainerSection(commonProps)}

            {/* ===== NÓ NORMAL SELECIONADO ===== */}
            {props.selectedNode && !isContainerSelected && renderNodeSection(commonProps)}

            {/* ===== CONEXÃO SELECIONADA ===== */}
            {props.selectedEdge && !props.selectedNode && renderEdgeSection(commonProps)}

            {/* ===== NENHUM ELEMENTO SELECIONADO ===== */}
            {!props.selectedNode && !props.selectedEdge && renderEmptySection()}
          </div>
        )}
      </div>

    </div>
  );
};

export default SidebarContent;