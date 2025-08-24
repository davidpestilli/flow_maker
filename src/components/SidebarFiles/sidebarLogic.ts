// PainelResumo/sidebarLogic.ts - Lógica centralizada do Sidebar
import { useState, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import { useSidebarNodeStates } from '../SidebarFiles/sidebarNodeStates';
import { useSidebarEdgeStates } from '../SidebarFiles/sidebarEdgeStates';
import { useSidebarFileStates } from '../SidebarFiles/sidebarFileStates';
import { ReconnectionMode } from '../../types/detachableConnections';

// Interface principal exportada
export interface SidebarProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  onUpdateNode: (nodeId: string, updates: any) => void;
  onUpdateEdge: (edgeId: string, updates: any) => void;
  onUpdateMultipleNodes?: (nodeIds: string[], updates: any) => void;
  onUpdateMultipleEdges?: (edgeIds: string[], updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  onUpdateCurrentData?: (nodeData: any, edgeData: any) => void;
  flowTitle: string;
  onFlowTitleChange: (title: string) => void;
  onPublishFlow: () => void;
  nodes: Node[];
  edges: Edge[];
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
  editingFlowId?: string | null;
  onCancelEdit?: () => void;
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    publishMessage?: string;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
  // Props para o botão de reconexão
  detachableMode?: boolean;
  setDetachableMode?: (mode: boolean) => void;
  onCancelDetachableOperation?: () => void;
  activateReconnectionMode?: (mode: ReconnectionMode, edgeId?: string) => void;
  reconnectionMode?: ReconnectionMode;
  // Props para controles de slide
  headerCollapsed?: boolean;
}

// Hook para estados centralizados
export const useSidebarStates = (selectedNode: Node | null, selectedEdge: Edge | null, flowTitle: string) => {
  const nodeStates = useSidebarNodeStates(selectedNode);
  const edgeStates = useSidebarEdgeStates(selectedEdge);
  const fileStates = useSidebarFileStates(flowTitle);

  return {
    ...nodeStates,
    ...edgeStates,
    ...fileStates
  };
};

// Hook para handlers
export const useSidebarHandlers = (props: SidebarProps, states: any) => {
  // Função para atualizar dados do nó
  const updateNodeData = (updates: any) => {
    // Mapear chaves de updates para setters corretos
    const keyMapping: { [key: string]: string } = {
      'text': 'setNodeText',
      'fontSize': 'setFontSize',
      'fontFamily': 'setFontFamily', 
      'textAlign': 'setTextAlign',
      'isBold': 'setIsBold',
      'isItalic': 'setIsItalic',
      'isStrikethrough': 'setIsStrikethrough',
      'textColor': 'setTextColor',
      'backgroundColor': 'setBackgroundColor',
      'borderColor': 'setBorderColor',
      'borderWidth': 'setBorderWidth',
      'borderRadius': 'setBorderRadius',
      'nodeWidth': 'setNodeWidth',
      'nodeHeight': 'setNodeHeight',
      'padding': 'setPadding',
      'hasShadow': 'setHasShadow',
      'shadowOpacity': 'setShadowOpacity',
      'nodeOpacity': 'setNodeOpacity',
      'selectedIcon': 'setSelectedIcon',
      'isInteractive': 'setIsInteractive',
      'actionType': 'setActionType',
      'linkedFlowId': 'setLinkedFlowId',
      'customContent': 'setCustomContent'
    };

    // Atualizar estados locais usando o mapeamento correto
    Object.keys(updates).forEach(key => {
      const setterName = keyMapping[key];
      const setter = states[setterName];
      if (setter && updates[key] !== undefined) {
        console.log(`🔄 Atualizando estado local do nó: ${key} -> ${setterName}:`, updates[key]);
        setter(updates[key]);
      }
    });

    // Propagar para o ReactFlow
    if (props.selectedNode) {
      props.onUpdateNode(props.selectedNode.id, updates);
    }
  };

  // Função para atualizar dados do edge
  const updateEdgeData = (updates: any) => {
    // Mapear chaves de updates para setters corretos
    const keyMapping: { [key: string]: string } = {
      'label': 'setEdgeLabel',
      'color': 'setEdgeColor', 
      'width': 'setEdgeWidth',
      'style': 'setEdgeStyle',
      'opacity': 'setEdgeOpacity',
      'type': 'setEdgeType',
      'animated': 'setEdgeAnimated',
      'labelColor': 'setEdgeLabelColor',
      'labelBold': 'setEdgeLabelBold',
      'labelItalic': 'setEdgeLabelItalic',
      'labelUnderline': 'setEdgeLabelUnderline',
      'arrowType': 'setArrowType',
      'arrowSize': 'setArrowSize',
      'hasStartArrow': 'setHasStartArrow',
      'labelFontSize': 'setEdgeLabelFontSize'
    };

    // Atualizar estados locais usando o mapeamento correto
    Object.keys(updates).forEach(key => {
      const setterName = keyMapping[key];
      const setter = states[setterName];
      if (setter && updates[key] !== undefined) {
        console.log(`🔄 Atualizando estado local: ${key} -> ${setterName}:`, updates[key]);
        setter(updates[key]);
      }
    });

    // Propagar para o ReactFlow (conversão dos dados da sidebar para formato ReactFlow)
    if (props.selectedEdge) {
      console.log('🚀 Propagando atualização para ReactFlow:', {
        edgeId: props.selectedEdge.id,
        updates: updates
      });
      
      const edgeUpdates: any = {};
      
      if (updates.label !== undefined) {
        console.log('🏷️ Atualizando label da edge:', updates.label);
        edgeUpdates.label = updates.label;
      }
      if (updates.type !== undefined) edgeUpdates.type = updates.type;
      if (updates.animated !== undefined) edgeUpdates.animated = updates.animated;
      
      // Style updates
      if (updates.color || updates.width || updates.opacity || updates.style) {
        edgeUpdates.style = {};
        if (updates.color) edgeUpdates.style.stroke = updates.color;
        if (updates.width) edgeUpdates.style.strokeWidth = updates.width;
        if (updates.opacity !== undefined) edgeUpdates.style.opacity = updates.opacity;
        if (updates.style) {
          if (updates.style === "dashed") edgeUpdates.style.strokeDasharray = "5,5";
          else if (updates.style === "dotted") edgeUpdates.style.strokeDasharray = "2,2";
          else edgeUpdates.style.strokeDasharray = undefined;
        }
      }
      
      // Label style updates
      if (updates.labelColor || updates.labelBold !== undefined || 
        updates.labelItalic !== undefined || updates.labelUnderline !== undefined ||
        updates.labelFontSize !== undefined) {
        edgeUpdates.labelStyle = {};
        if (updates.labelColor) edgeUpdates.labelStyle.fill = updates.labelColor;
        if (updates.labelBold !== undefined) {
          edgeUpdates.labelStyle.fontWeight = updates.labelBold ? 'bold' : 'normal';
        }
        if (updates.labelItalic !== undefined) {
          edgeUpdates.labelStyle.fontStyle = updates.labelItalic ? 'italic' : 'normal';
        }
        if (updates.labelUnderline !== undefined) {
          edgeUpdates.labelStyle.textDecoration = updates.labelUnderline ? 'underline' : 'none';
        }
      }

      if (updates.labelFontSize !== undefined) {
        const fontSize = updates.labelFontSize;
        
        edgeUpdates.labelStyle = {
          ...edgeUpdates.labelStyle,
          fontSize: `${fontSize}px`,
          textAnchor: 'middle',
          dominantBaseline: 'alphabetic',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        };
        
        edgeUpdates.labelBgPadding = [fontSize * 0.8, fontSize * 0.6];
        edgeUpdates.labelBgBorderRadius = fontSize * 0.2;
        edgeUpdates.labelBgStyle = { 
          fill: 'rgba(255, 255, 255, 0.9)', 
          stroke: 'rgba(0,0,0,0.1)', 
          strokeWidth: 1,
          transform: 'translateX(-9px)'
        };
      }
      
      // Arrow updates
      if (updates.arrowType !== undefined || updates.arrowSize !== undefined || updates.hasStartArrow !== undefined) {
        const currentArrowType = updates.arrowType !== undefined ? updates.arrowType : states.arrowType;
        const currentArrowSize = updates.arrowSize !== undefined ? updates.arrowSize : states.arrowSize;
        const currentColor = updates.color || states.edgeColor;
        const currentHasStartArrow = updates.hasStartArrow !== undefined ? updates.hasStartArrow : states.hasStartArrow;
        
        if (currentArrowType === "none") {
          edgeUpdates.markerEnd = null;
          edgeUpdates.markerStart = null;
        } else {
          edgeUpdates.markerEnd = {
            type: currentArrowType,
            width: currentArrowSize,
            height: currentArrowSize,
            color: currentColor
          };
          
          edgeUpdates.markerStart = currentHasStartArrow ? {
            type: currentArrowType,
            width: currentArrowSize,
            height: currentArrowSize,
            color: currentColor
          } : null;
        }
      }

      console.log('🔧 Chamando props.onUpdateEdge com:', {
        edgeId: props.selectedEdge.id,
        edgeUpdates: edgeUpdates
      });
      
      props.onUpdateEdge(props.selectedEdge.id, edgeUpdates);
    }
  };

  // Handlers para arquivos
  const handleFlowTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    states.setLocalFlowTitle(newTitle);
    props.onFlowTitleChange(newTitle);
  };

  const handlePublishFlow = () => {
    if (!states.localFlowTitle.trim()) {
      alert("Por favor, dê um nome ao fluxograma antes de publicar.");
      return;
    }
    
    if (props.nodes.length === 0) {
      alert("Adicione pelo menos um elemento ao fluxograma antes de publicar.");
      return;
    }
    
    props.onPublishFlow();
    states.setShowPublishSuccess(true);
    setTimeout(() => states.setShowPublishSuccess(false), 2000);
  };

  // Handler para cancelar edição
  const handleCancelEdit = () => {
    if (props.onCancelEdit) {
      if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
        props.onCancelEdit();
      }
    }
  };

  return {
    updateNodeData,
    updateEdgeData,
    handleFlowTitleChange,
    handlePublishFlow,
    handleCancelEdit
  };
};

// Hook para sincronização de dados
export const useSidebarDataSync = (states: any, handlers: any, props: SidebarProps) => {
  // Objeto com todos os dados do nó
  const nodeData = {
    text: states.nodeText,
    fontSize: states.fontSize,
    fontFamily: states.fontFamily,
    textAlign: states.textAlign,
    isBold: states.isBold,
    isItalic: states.isItalic,
    isStrikethrough: states.isStrikethrough,
    textColor: states.textColor,
    backgroundColor: states.backgroundColor,
    borderColor: states.borderColor,
    borderWidth: states.borderWidth,
    borderRadius: states.borderRadius,
    nodeWidth: states.nodeWidth,
    nodeHeight: states.nodeHeight,
    padding: states.padding,
    hasShadow: states.hasShadow,
    shadowOpacity: states.shadowOpacity,
    nodeOpacity: states.nodeOpacity,
    selectedIcon: states.selectedIcon,
    isInteractive: states.isInteractive,
    actionType: states.actionType,
    linkedFlowId: states.linkedFlowId,
    customContent: states.customContent,
  };

  // Objeto com todos os dados do edge
  const edgeData = {
    label: states.edgeLabel,
    color: states.edgeColor,
    width: states.edgeWidth,
    style: states.edgeStyle,
    opacity: states.edgeOpacity,
    type: states.edgeType,
    animated: states.edgeAnimated,
    labelColor: states.edgeLabelColor,
    labelBold: states.edgeLabelBold,
    labelItalic: states.edgeLabelItalic,
    labelUnderline: states.edgeLabelUnderline,
    arrowType: states.arrowType,
    arrowSize: states.arrowSize,
    hasStartArrow: states.hasStartArrow,
    labelFontSize: states.edgeLabelFontSize,
  };

  // Objeto com dados dos arquivos
  const fileData = {
    localFlowTitle: states.localFlowTitle,
    showPublishSuccess: states.showPublishSuccess,
    handleFlowTitleChange: handlers.handleFlowTitleChange,
    handlePublishFlow: handlers.handlePublishFlow,
    nodes: props.nodes,
    edges: props.edges,
    editingFlowId: props.editingFlowId,
    onCancelEdit: handlers.handleCancelEdit
  };

  // UseEffect para enviar dados atuais para o App sempre que mudarem
  useEffect(() => {
    if (props.onUpdateCurrentData) {
      props.onUpdateCurrentData(nodeData, edgeData);
    }
  }, [nodeData, edgeData, props.onUpdateCurrentData]);

  return { nodeData, edgeData, fileData };
};