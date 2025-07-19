// hooks/useTemplateLogic.ts - Lógica para sistema de templates - VERSÃO FINAL CORRIGIDA
import { useState, useCallback } from "react";
import type { Node, Edge } from "reactflow";

interface TemplateLogicProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  currentSidebarNodeDataRef: React.MutableRefObject<any>;
  currentSidebarEdgeDataRef: React.MutableRefObject<any>;
  updateNodeFuncRef: React.MutableRefObject<((nodeId: string, updates: any) => void) | null>;
  updateEdgeFuncRef: React.MutableRefObject<((edgeId: string, updates: any) => void) | null>;
  // ✅ ESTADO EXTERNO - EVITA DUPLICAÇÃO
  globalTemplate: any;
  setGlobalTemplate: (template: any) => void;
}

export const useTemplateLogic = ({
  selectedNode,
  selectedEdge,
  currentSidebarNodeDataRef,
  currentSidebarEdgeDataRef,
  updateNodeFuncRef,
  updateEdgeFuncRef,
  globalTemplate,
  setGlobalTemplate
}: TemplateLogicProps) => {
  // =============== APENAS ESTADO DE FEEDBACK VISUAL ===============
  const [showTemplateSuccess, setShowTemplateSuccess] = useState(false);

  // =============== FUNÇÃO PARA COPIAR TEMPLATE DE NÓ ===============
  const copyNodeTemplate = useCallback(() => {
    console.log('🎨 copyNodeTemplate called!', {
      hasSelectedNode: !!selectedNode,
      selectedNodeId: selectedNode?.id,
      sidebarData: currentSidebarNodeDataRef.current
    });
    
    if (!selectedNode) {
      console.warn('No node selected for template copying');
      return;
    }
    
    const sidebarData = currentSidebarNodeDataRef.current;
    
    // Fallback: usar dados do próprio nó quando sidebar data não está disponível
    const sourceData = sidebarData || selectedNode.data;
    
    if (!sourceData) {
      console.warn('Neither sidebar data nor node data available');
      return;
    }
    
    const nodeTemplate = {
      type: 'node',
      data: {
        // ✅ PROPRIEDADES VISUAIS APENAS (SEM LABEL = SEM ALTERAÇÃO DE FORMA)
        backgroundColor: sourceData.backgroundColor || sourceData.style?.backgroundColor || '#ffffff',
        borderColor: sourceData.borderColor || sourceData.style?.borderColor || '#9ca3af',
        textColor: sourceData.textColor || sourceData.style?.color || '#000000',
        fontSize: sourceData.fontSize || 14,
        fontFamily: sourceData.fontFamily || 'Inter',
        textAlign: sourceData.textAlign || 'center',
        isBold: sourceData.isBold || false,
        isItalic: sourceData.isItalic || false,
        isStrikethrough: sourceData.isStrikethrough || false,
        borderWidth: sourceData.borderWidth || 2,
        borderRadius: sourceData.borderRadius || 8,
        nodeWidth: sourceData.nodeWidth || 'auto',
        nodeHeight: sourceData.nodeHeight || 'auto',
        padding: sourceData.padding || 16,
        hasShadow: sourceData.hasShadow !== false,
        shadowOpacity: sourceData.shadowOpacity || 0.1,
        nodeOpacity: sourceData.nodeOpacity || 1,
        selectedIcon: sourceData.selectedIcon || '',
      },
      sourceNodeId: selectedNode.id,
      copiedAt: Date.now() // ✅ TIMESTAMP PARA DEBUG
    };

    console.log('🎨 COPYING NODE TEMPLATE - Shape will be preserved:', {
      nodeId: selectedNode.id,
      originalShape: selectedNode.data?.label || 'unknown',
      templateData: nodeTemplate.data,
      dataSource: sidebarData ? 'sidebar' : 'node fallback',
      timestamp: nodeTemplate.copiedAt
    });
    
    setGlobalTemplate(nodeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  }, [selectedNode, currentSidebarNodeDataRef, setGlobalTemplate]);

  // =============== FUNÇÃO PARA COPIAR TEMPLATE DE EDGE ===============
  const copyEdgeTemplate = useCallback(() => {
    if (!selectedEdge) {
      console.warn('No edge selected for template copying');
      return;
    }
    
    const sidebarData = currentSidebarEdgeDataRef.current;
    
    // Fallback: usar dados do próprio edge quando sidebar data não está disponível
    const sourceData = sidebarData || {
      type: selectedEdge.type || 'smoothstep',
      animated: selectedEdge.animated !== false,
      color: selectedEdge.style?.stroke || '#374151',
      width: selectedEdge.style?.strokeWidth || 2,
      opacity: selectedEdge.style?.opacity || 1,
      style: selectedEdge.style?.strokeDasharray ? 
        (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid",
      labelColor: selectedEdge.labelStyle?.fill || '#374151',
      labelBold: selectedEdge.labelStyle?.fontWeight === 'bold' || false,
      labelItalic: selectedEdge.labelStyle?.fontStyle === 'italic' || false,
      labelUnderline: selectedEdge.labelStyle?.textDecoration === 'underline' || false,
      arrowType: typeof selectedEdge.markerEnd === 'string' ? selectedEdge.markerEnd : selectedEdge.markerEnd?.type || 'none',
      arrowSize: typeof selectedEdge.markerEnd === 'object' && selectedEdge.markerEnd ? (selectedEdge.markerEnd as any).width || 20 : 20,
      hasStartArrow: !!selectedEdge.markerStart,
    };
    
    const edgeTemplate = {
      type: 'edge',
      data: {
        type: sourceData.type,
        animated: sourceData.animated,
        color: sourceData.color,
        width: sourceData.width,
        opacity: sourceData.opacity,
        style: sourceData.style,
        labelColor: sourceData.labelColor,
        labelBold: sourceData.labelBold,
        labelItalic: sourceData.labelItalic,
        labelUnderline: sourceData.labelUnderline,
        arrowType: sourceData.arrowType,
        arrowSize: sourceData.arrowSize,
        hasStartArrow: sourceData.hasStartArrow,
      },
      sourceEdgeId: selectedEdge.id,
      copiedAt: Date.now() // ✅ TIMESTAMP PARA DEBUG
    };

    console.log('🎨 COPYING EDGE TEMPLATE:', {
      edgeId: selectedEdge.id,
      templateData: edgeTemplate.data,
      dataSource: sidebarData ? 'sidebar' : 'edge fallback',
      timestamp: edgeTemplate.copiedAt
    });
    
    setGlobalTemplate(edgeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  }, [selectedEdge, currentSidebarEdgeDataRef, setGlobalTemplate]);

  // =============== FUNÇÃO PARA APLICAR TEMPLATE EM NÓ ===============
  const applyNodeTemplate = useCallback(() => {
    if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) {
      console.warn('Cannot apply node template:', {
        hasTemplate: !!globalTemplate,
        templateType: globalTemplate?.type,
        hasSelectedNode: !!selectedNode
      });
      return;
    }

    const templateData = globalTemplate.data;
    
    console.log('🎨 APPLYING NODE TEMPLATE - Shape preserved:', {
      targetNodeId: selectedNode.id,
      targetOriginalShape: selectedNode.data?.label || 'unknown',
      templateData: templateData,
      templateCopiedAt: globalTemplate.copiedAt,
      applyingAt: Date.now()
    });

    // ✅ CRUCIAL: Não incluir 'label' para preservar a forma geométrica
    const nodeUpdates = {
      backgroundColor: templateData.backgroundColor,
      borderColor: templateData.borderColor,
      textColor: templateData.textColor,
      fontSize: templateData.fontSize,
      fontFamily: templateData.fontFamily,
      textAlign: templateData.textAlign,
      isBold: templateData.isBold,
      isItalic: templateData.isItalic,
      isStrikethrough: templateData.isStrikethrough,
      borderWidth: templateData.borderWidth,
      borderRadius: templateData.borderRadius,
      nodeWidth: templateData.nodeWidth,
      nodeHeight: templateData.nodeHeight,
      padding: templateData.padding,
      hasShadow: templateData.hasShadow,
      shadowOpacity: templateData.shadowOpacity,
      nodeOpacity: templateData.nodeOpacity,
      selectedIcon: templateData.selectedIcon,
    };

    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(selectedNode.id, nodeUpdates);
      console.log('✅ Node template applied successfully');
    } else {
      console.error('❌ updateNodeFuncRef.current is null');
    }

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  }, [globalTemplate, selectedNode, updateNodeFuncRef]);

  // =============== FUNÇÃO PARA APLICAR TEMPLATE EM EDGE ===============
  const applyEdgeTemplate = useCallback(() => {
    if (!globalTemplate || globalTemplate.type !== 'edge' || !selectedEdge) {
      console.warn('Cannot apply edge template:', {
        hasTemplate: !!globalTemplate,
        templateType: globalTemplate?.type,
        hasSelectedEdge: !!selectedEdge
      });
      return;
    }

    const templateData = globalTemplate.data;
    
    console.log('🎨 APPLYING EDGE TEMPLATE:', {
      targetEdgeId: selectedEdge.id,
      templateData: templateData,
      templateCopiedAt: globalTemplate.copiedAt,
      applyingAt: Date.now()
    });

    const edgeUpdates: any = {
      type: templateData.type,
      animated: templateData.animated,
      style: {
        stroke: templateData.color,
        strokeWidth: templateData.width,
        opacity: templateData.opacity,
        strokeDasharray: templateData.style === 'dashed' ? '5,5' : 
                        templateData.style === 'dotted' ? '2,2' : 'none'
      },
      labelStyle: {
        fill: templateData.labelColor,
        fontWeight: templateData.labelBold ? 'bold' : 'normal',
        fontStyle: templateData.labelItalic ? 'italic' : 'normal',
        textDecoration: templateData.labelUnderline ? 'underline' : 'none'
      }
    };

    if (templateData.arrowType && templateData.arrowType !== "none") {
      edgeUpdates.markerEnd = {
        type: templateData.arrowType,
        width: templateData.arrowSize || 20,
        height: templateData.arrowSize || 20,
        color: templateData.color
      };

      if (templateData.hasStartArrow) {
        edgeUpdates.markerStart = {
          type: templateData.arrowType,
          width: templateData.arrowSize || 20,
          height: templateData.arrowSize || 20,
          color: templateData.color
        };
      } else {
        edgeUpdates.markerStart = null;
      }
    } else {
      edgeUpdates.markerEnd = null;
      edgeUpdates.markerStart = null;
    }

    if (updateEdgeFuncRef.current) {
      updateEdgeFuncRef.current(selectedEdge.id, edgeUpdates);
      console.log('✅ Edge template applied successfully');
    } else {
      console.error('❌ updateEdgeFuncRef.current is null');
    }

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  }, [globalTemplate, selectedEdge, updateEdgeFuncRef]);

  // =============== FUNÇÃO PARA LIMPAR TEMPLATE ===============
  const clearTemplate = useCallback(() => {
    console.log('🗑️ Clearing template');
    setGlobalTemplate(null);
  }, [setGlobalTemplate]);

  // =============== FUNÇÃO PARA ATUALIZAR DADOS ATUAIS DA SIDEBAR ===============
  const updateCurrentSidebarData = useCallback((nodeData: any, edgeData: any) => {
    currentSidebarNodeDataRef.current = nodeData;
    currentSidebarEdgeDataRef.current = edgeData;
  }, [currentSidebarNodeDataRef, currentSidebarEdgeDataRef]);

  return {
    // ✅ NÃO RETORNA globalTemplate/setGlobalTemplate (usa os externos)
    showTemplateSuccess,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,
    updateCurrentSidebarData,
    hasNodeTemplate: globalTemplate?.type === 'node',
    hasEdgeTemplate: globalTemplate?.type === 'edge'
  };
};