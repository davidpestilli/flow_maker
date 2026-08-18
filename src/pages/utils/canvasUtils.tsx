import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import { ContainerUtils, Z_INDEX_CONFIG } from '../../types/containers';
import type { ContainerData } from '../../types/containers';
import { createTextBoxNodeData, isTextBoxNodeType } from '../../utils/textBoxUtils';

export const useCanvasUtils = () => {
  // Função para carregar dados no canvas
  const loadCanvasData = useCallback((
    newNodes: Node[], 
    newEdges: Edge[],
    setNodes: any,
    setEdges: any,
    onNodeSelect: any,
    onEdgeSelect: any,
    setShowInstructions: any
  ) => {
    if (!newNodes || !newEdges) {
      console.error('❌ Dados inválidos recebidos:', { newNodes, newEdges });
      return;
    }

    // Processar nós para garantir compatibilidade
    const processedNodes = newNodes.map((node, index) => {
      const processedNode = {
        ...node,
        id: node.id || `node-${Date.now()}-${index}`,
        type: node.type || 'custom',
        position: node.position || { x: 100 + index * 200, y: 100 },
        data: {
          label: 'Nó',
          backgroundColor: '#ffffff',
          borderColor: '#9ca3af',
          borderWidth: 2,
          borderRadius: 8,
          fontSize: 14,
          fontFamily: 'Inter',
          textAlign: 'center',
          textColor: '#000000',
          nodeWidth: 'auto',
          nodeHeight: 'auto',
          padding: 16,
          hasShadow: true,
          shadowOpacity: 0.1,
          nodeOpacity: 1,
          isBold: false,
          isItalic: false,
          isStrikethrough: false,
          selectedIcon: '',
          isInteractive: false,
          actionType: 'none',
          linkedFlowId: '',
          customContent: {},
          ...node.data
        }
      };
      
      return processedNode;
    });

    // Processar edges
    const processedEdges = newEdges.map((edge, index) => {
      const topLevelLabel = typeof edge.label === 'string' ? edge.label : '';
      const dataLabel = typeof edge.data?.label === 'string' ? edge.data.label : '';
      const resolvedLabel = dataLabel || topLevelLabel;
      const labelStyle = edge.labelStyle || {};

      // ✅ Sempre usar smartEdge
      const processedEdge = {
        ...edge,
        id: edge.id || `edge-${Date.now()}-${index}`,
        type: 'smartEdge',
        label: resolvedLabel || undefined,
        style: {
          stroke: '#b1b1b7',
          strokeWidth: 2,
          ...edge.style
        },
        markerEnd: edge.markerEnd || {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: edge.style?.stroke || '#b1b1b7'
        },
        data: {
          ...edge.data,
          label: resolvedLabel || undefined,
          labelColor: edge.data?.labelColor ?? (typeof labelStyle.fill === 'string' ? labelStyle.fill : undefined),
          labelFontSize: edge.data?.labelFontSize ?? (typeof labelStyle.fontSize === 'number' ? labelStyle.fontSize : undefined),
          labelBold: edge.data?.labelBold ?? (labelStyle.fontWeight === 'bold' || labelStyle.fontWeight === 600),
          labelItalic: edge.data?.labelItalic ?? labelStyle.fontStyle === 'italic',
          labelUnderline: edge.data?.labelUnderline ?? labelStyle.textDecoration === 'underline',
          controlPoints: edge.data?.controlPoints || [],
          isDragging: false,
          originalStroke: edge.data?.originalStroke || edge.style?.stroke || '#b1b1b7',
          originalStrokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
          originalOpacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
          originalType: edge.data?.originalType || edge.type || 'smoothstep',
          originalAnimated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : (edge.animated || false),
          originalMarkerEnd: edge.data?.originalMarkerEnd || edge.markerEnd,
          originalMarkerStart: edge.data?.originalMarkerStart || edge.markerStart,
          originalLabelStyle: edge.data?.originalLabelStyle || labelStyle
        }
      };
      
      return processedEdge;
    });

    // Forçar limpeza antes de carregar
    setNodes([]);
    setEdges([]);
    
    // Carregar com delay para garantir que a limpeza seja processada
    setTimeout(() => {
      setNodes(processedNodes);
      setEdges(processedEdges);
      
      console.log('📊 Fluxo carregado no canvas:', { nodes: processedNodes.length, edges: processedEdges.length });
    }, 50);
    
    // Limpar seleções
    onNodeSelect(null);
    onEdgeSelect(null);
    
    // Esconder instruções se houver conteúdo
    if (processedNodes.length > 0) {
      setShowInstructions(false);
    }
  }, []);

  // Função para drop de elementos
  const handleDrop = useCallback((
    event: React.DragEvent,
    project: any,
    setNodes: any
  ) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("application/reactflow");
    if (!type) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const position = project({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    });

    // Detectar se é container
    const isContainer = ContainerUtils.isContainerType(type);

    let newNodeData: any = {
      label: type,
      text: type,
      backgroundColor: "#ffffff",
      borderColor: "#9ca3af",
      textColor: "#000000",
      fontSize: 14,
      fontFamily: "Inter",
      textAlign: "center",
      isBold: false,
      isItalic: false,
      isStrikethrough: false,
      nodeWidth: "auto",
      nodeHeight: "auto",
      padding: 24,
      borderWidth: 2,
      borderRadius: 8,
      hasShadow: true,
      shadowOpacity: 0.1,
      nodeOpacity: 1,
      selectedIcon: "",
      isInteractive: false,
      actionType: 'none',
      linkedFlowId: '',
      customContent: {},
    };

    // Configurações específicas para containers
    if (isContainer) {
      const containerData = ContainerUtils.createDefaultContainerData(type);
      newNodeData = {
        ...newNodeData,
        containerData,
        width: containerData.minWidth,
        height: containerData.minHeight,
      };
    }

    // Customizações específicas para paralelogramo
    if (type === 'parallelogram') {
      newNodeData.text = "parallelogram";
    }

    // Configurações específicas para TextBox
    if (type === 'textBox' || type === 'textBoxDotted') {
      newNodeData = {
        ...newNodeData,
        ...createTextBoxNodeData(type),
      };
    }

    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type: isContainer ? type : (isTextBoxNodeType(type) ? type : "custom"),
      position,
      data: newNodeData,
      zIndex: isContainer ? Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES,
      ...(isContainer && {
        width: newNodeData.width,
        height: newNodeData.height,
      }),
      ...(isTextBoxNodeType(type) && {
        width: newNodeData.width,
        height: newNodeData.height,
      }),
    };

    setNodes((nds: Node[]) => nds.concat(newNode));
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  return {
    loadCanvasData,
    handleDrop,
    handleDragOver
  };
};
