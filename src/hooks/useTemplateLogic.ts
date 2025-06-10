// hooks/useTemplateLogic.ts - Lógica para sistema de templates de nós e edges
import { useState, useCallback } from "react";
import type { Node, Edge } from "reactflow";

interface TemplateLogicProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  currentSidebarNodeDataRef: React.MutableRefObject<any>;
  currentSidebarEdgeDataRef: React.MutableRefObject<any>;
  updateNodeFuncRef: React.MutableRefObject<((nodeId: string, updates: any) => void) | null>;
  updateEdgeFuncRef: React.MutableRefObject<((edgeId: string, updates: any) => void) | null>;
}

export const useTemplateLogic = ({
  selectedNode,
  selectedEdge,
  currentSidebarNodeDataRef,
  currentSidebarEdgeDataRef,
  updateNodeFuncRef,
  updateEdgeFuncRef
}: TemplateLogicProps) => {
  // =============== ESTADO DO TEMPLATE ===============
  const [globalTemplate, setGlobalTemplate] = useState<any>(null);
  const [showTemplateSuccess, setShowTemplateSuccess] = useState(false);

  // =============== FUNÇÃO PARA COPIAR TEMPLATE DE NÓ ===============
  const copyNodeTemplate = useCallback(() => {
    if (!selectedNode) return;
    
    const sidebarData = currentSidebarNodeDataRef.current;
    
    if (!sidebarData) {
      console.warn('Sidebar node data not available, falling back to node data');
      return;
    }
    
    const nodeTemplate = {
      type: 'node',
      data: {
        label: sidebarData.label,
        backgroundColor: sidebarData.backgroundColor,
        borderColor: sidebarData.borderColor,
        textColor: sidebarData.textColor,
        fontSize: sidebarData.fontSize,
        fontFamily: sidebarData.fontFamily,
        textAlign: sidebarData.textAlign,
        isBold: sidebarData.isBold,
        isItalic: sidebarData.isItalic,
        isStrikethrough: sidebarData.isStrikethrough,
        borderWidth: sidebarData.borderWidth,
        borderRadius: sidebarData.borderRadius,
        nodeWidth: sidebarData.nodeWidth,
        nodeHeight: sidebarData.nodeHeight,
        padding: sidebarData.padding,
        hasShadow: sidebarData.hasShadow,
        shadowOpacity: sidebarData.shadowOpacity,
        nodeOpacity: sidebarData.nodeOpacity,
        selectedIcon: sidebarData.selectedIcon,
      },
      sourceNodeId: selectedNode.id
    };

    console.log('Copying node template with SIDEBAR data:', nodeTemplate.data);
    setGlobalTemplate(nodeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  }, [selectedNode, currentSidebarNodeDataRef]);

  // =============== FUNÇÃO PARA COPIAR TEMPLATE DE EDGE ===============
  const copyEdgeTemplate = useCallback(() => {
    if (!selectedEdge) return;
    
    const sidebarData = currentSidebarEdgeDataRef.current;
    
    if (!sidebarData) {
      console.warn('Sidebar edge data not available, falling back to edge data');
      return;
    }
    
    const edgeTemplate = {
      type: 'edge',
      data: {
        type: sidebarData.type,
        animated: sidebarData.animated,
        color: sidebarData.color,
        width: sidebarData.width,
        opacity: sidebarData.opacity,
        style: sidebarData.style,
        labelColor: sidebarData.labelColor,
        labelBold: sidebarData.labelBold,
        labelItalic: sidebarData.labelItalic,
        labelUnderline: sidebarData.labelUnderline,
        arrowType: sidebarData.arrowType,
        arrowSize: sidebarData.arrowSize,
        hasStartArrow: sidebarData.hasStartArrow,
      },
      sourceEdgeId: selectedEdge.id
    };

    console.log('Copying edge template with SIDEBAR data:', edgeTemplate.data);
    setGlobalTemplate(edgeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  }, [selectedEdge, currentSidebarEdgeDataRef]);

  // =============== FUNÇÃO PARA APLICAR TEMPLATE EM NÓ ===============
  const applyNodeTemplate = useCallback(() => {
    if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) return;

    const templateData = globalTemplate.data;
    console.log('Applying node template data:', templateData);

    const nodeUpdates = {
      label: templateData.label,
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
    }

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  }, [globalTemplate, selectedNode, updateNodeFuncRef]);

  // =============== FUNÇÃO PARA APLICAR TEMPLATE EM EDGE ===============
  const applyEdgeTemplate = useCallback(() => {
    if (!globalTemplate || globalTemplate.type !== 'edge' || !selectedEdge) return;

    const templateData = globalTemplate.data;
    console.log('Applying edge template data:', templateData);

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
    }

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  }, [globalTemplate, selectedEdge, updateEdgeFuncRef]);

  // =============== FUNÇÃO PARA LIMPAR TEMPLATE ===============
  const clearTemplate = useCallback(() => {
    setGlobalTemplate(null);
  }, []);

  // =============== FUNÇÃO PARA ATUALIZAR DADOS ATUAIS DA SIDEBAR ===============
  const updateCurrentSidebarData = useCallback((nodeData: any, edgeData: any) => {
    currentSidebarNodeDataRef.current = nodeData;
    currentSidebarEdgeDataRef.current = edgeData;
  }, [currentSidebarNodeDataRef, currentSidebarEdgeDataRef]);

  return {
    globalTemplate,
    setGlobalTemplate,
    showTemplateSuccess,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,
    updateCurrentSidebarData
  };
};