// SidebarContent.tsx - Arquivo Orquestrador com Sincronização Automática
import React, { useMemo, useEffect, useState } from "react";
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
  // Props para o sistema de reconexão
  detachableMode?: boolean;
  setDetachableMode?: (mode: boolean) => void;
  onCancelDetachableOperation?: () => void;
  activateReconnectionMode?: (mode: any, edgeId?: string) => void;
  // NOVO: Callback para adicionar forma com clique
  onAddShape?: (shapeType: string) => void;
}

const SidebarContent = (props: SidebarContentProps) => {
  // ✅ SOLUÇÃO CRÍTICA: Sincronizar selectedNode com array atual de nodes
  const currentSelectedNode = useMemo(() => {
    if (!props.selectedNode) return null;
    
    // Buscar o nó atual no array de nodes do fileData
    const updatedNode = props.fileData.nodes.find(node => node.id === props.selectedNode?.id);
    
    if (updatedNode) {
      console.log('🔄 Sincronizando selectedNode:', {
        originalLanes: props.selectedNode.data.containerData?.lanes?.length || 0,
        updatedLanes: updatedNode.data.containerData?.lanes?.length || 0,
        nodeId: updatedNode.id
      });
      return updatedNode;
    }
    
    // Fallback para o nó original se não encontrar
    return props.selectedNode;
  }, [props.selectedNode, props.fileData.nodes]);

  const currentSelectedEdge = useMemo(() => {
    if (!props.selectedEdge) return null;
    return props.fileData.edges.find((edge) => edge.id === props.selectedEdge?.id) ?? props.selectedEdge;
  }, [props.selectedEdge, props.fileData.edges]);

  // ✅ SOLUÇÃO ADICIONAL: Estado local para forçar re-renders (removido)
  // const [refreshKey, setRefreshKey] = useState(0);

  // ✅ Detectar mudanças no container selecionado (sem forçar refresh)
  // Removido: useEffect que forçava refresh e causava fechamento do panel
  // useEffect(() => {
  //   if (currentSelectedNode?.data.containerData) {
  //     setRefreshKey(prev => prev + 1);
  //     console.log('🔄 Container data mudou, forçando refresh:', {
  //       nodeId: currentSelectedNode.id,
  //       lanes: currentSelectedNode.data.containerData.lanes?.length || 0,
  //       refreshKey
  //     });
  //   }
  // }, [
  //   currentSelectedNode?.data.containerData?.lanes?.length,
  //   currentSelectedNode?.data.containerData?.width,
  //   currentSelectedNode?.data.containerData?.height,
  //   currentSelectedNode?.data.containerData?.title
  // ]);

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
  } = useSidebarState(currentSelectedNode, currentSelectedEdge);

  // ✅ ATUALIZADO: Usar container logic com nó sincronizado
  const {
    isContainerSelected,
    updateContainerData,
    onDragStart
  } = useContainerLogic(currentSelectedNode, props.updateNodeData);

  // ✅ ENHANCED: Wrapper para updateContainerData (sem refresh forçado)
  const enhancedUpdateContainerData = React.useCallback((updates: any) => {
    console.log('📤 Enhanced updateContainerData called:', updates);
    
    // Chamar a função original
    updateContainerData(updates);
    
    // Removido: refresh forçado que causava fechamento do panel
    // setTimeout(() => {
    //   setRefreshKey(prev => prev + 1);
    //   console.log('✨ Forçando refresh do sidebar após update');
    // }, 150);
  }, [updateContainerData]);

  // Preparar props comuns para renderização com tipos corretos
  const commonProps = useMemo(() => ({
    selectedNode: currentSelectedNode, // ✅ Usar nó sincronizado
    selectedEdge: currentSelectedEdge,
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
    updateContainerData: enhancedUpdateContainerData, // ✅ Usar versão melhorada
    onDragStart,
    publishedFlows: props.publishedFlows,
    // Props para o sistema de reconexão
    detachableMode: props.detachableMode,
    setDetachableMode: props.setDetachableMode,
    onCancelDetachableOperation: props.onCancelDetachableOperation,
    activateReconnectionMode: props.activateReconnectionMode
  }), [
    currentSelectedNode,
    props.selectedEdge,
    props.selectedNodes,
    props.selectedEdges,
    props.nodeData,
    props.edgeData,
    props.updateNodeData,
    props.updateEdgeData,
    props.globalTemplate,
    props.showTemplateSuccess,
    props.onCopyNodeTemplate,
    props.onCopyEdgeTemplate,
    props.onApplyNodeTemplate,
    props.onApplyEdgeTemplate,
    props.onClearTemplate,
    expandedSections,
    expandedNodeGroups,
    expandedContainerGroups,
    expandedEdgeGroups,
    toggleSection,
    toggleNodeGroup,
    toggleContainerGroup,
    toggleEdgeGroup,
    isContainerSelected,
    enhancedUpdateContainerData,
    onDragStart,
    props.publishedFlows,
    props.detachableMode,
    props.setDetachableMode,
    props.onCancelDetachableOperation,
    props.activateReconnectionMode
    // refreshKey removido das dependências
  ]);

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
        onShapeClick={props.onAddShape} // NOVO: passar callback
      />

      {/* ===== SEÇÃO 3: EDIÇÃO ===== */}
      <div>
        <SectionHeader
          title={
            currentSelectedNode 
              ? (isContainerSelected ? "Editar Container" : "Editar Nó")
              : currentSelectedEdge
                ? "Editar Conexão"
                : "Edição"
          }
          icon="✏️"
          isExpanded={expandedSections.editing}
          onClick={() => toggleSection('editing')}
          badge={currentSelectedNode || currentSelectedEdge ? "Ativo" : null}
        />
        
        {expandedSections.editing && (
          <div className="mt-3 pl-4 pr-2 border-l-2 border-blue-100">
            
            {/* ===== CONTAINER SELECIONADO ===== */}
            {isContainerSelected && renderContainerSection(commonProps)}

            {/* ===== NÓ NORMAL SELECIONADO ===== */}
            {currentSelectedNode && !isContainerSelected && renderNodeSection(commonProps)}

            {/* ===== CONEXÃO SELECIONADA ===== */}
            {currentSelectedEdge && !currentSelectedNode && renderEdgeSection(commonProps)}

            {/* ===== NENHUM ELEMENTO SELECIONADO ===== */}
            {!currentSelectedNode && !currentSelectedEdge && renderEmptySection()}
          </div>
        )}
      </div>

      {/* ✅ DEBUG INFO (remover em produção) */}
      {process.env.NODE_ENV === 'development' && currentSelectedNode?.data.containerData && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-xs">
          <div className="font-medium text-yellow-800">🐛 Debug Info:</div>
          <div className="text-yellow-700 mt-1">
            • Node ID: {currentSelectedNode.id}<br/>
            • Lanes: {currentSelectedNode.data.containerData.lanes?.length || 0}<br/>
            • Width: {currentSelectedNode.data.containerData.width || 'não definida'}<br/>
            • Height: {currentSelectedNode.data.containerData.height || 'não definida'}<br/>
            • Refresh Key: (removido)
          </div>
        </div>
      )}

    </div>
  );
};

export default SidebarContent;