// utils/edgeNormalization.ts
import type { Edge } from 'reactflow';
import { MarkerType } from 'reactflow';

export const normalizeEdgesForViewing = (edges: Edge[]) => {
  return edges.map((edge) => {
    // Preservar valores originais
    const originalStroke = edge.data?.originalStroke || edge.style?.stroke || '#374151';
    const originalStrokeWidth = edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2;
    const originalOpacity = edge.data?.originalOpacity || edge.style?.opacity || 1;
    
    // CORREÇÃO PRINCIPAL: Preservar o tipo original da edge
    const originalType = edge.data?.originalType || edge.type || 'smartEdge';
    
    let normalizedType = originalType;
    if (edge.type === 'draggableStep' || originalType === 'draggableStep') {
      normalizedType = 'draggableStep';
    } else if (normalizedType === 'smoothstep' || normalizedType === 'step' || normalizedType === 'bezier') {
      // Tipos legados → SmartEdge (único renderizador disponível no viewer)
      normalizedType = 'smartEdge';
    }

    const originalAnimated = edge.data?.originalAnimated !== undefined ? 
      edge.data.originalAnimated : (edge.animated !== false);

    // Construir estilo normalizado
    const normalizedStyle = {
      stroke: originalStroke,
      strokeWidth: originalStrokeWidth,
      opacity: originalOpacity,
      cursor: 'default', // Não é clicável no modo de visualização
      // Preservar strokeDasharray se existir
      ...(edge.style?.strokeDasharray && { strokeDasharray: edge.style.strokeDasharray })
    };

    // Construir marker end normalizado
    let normalizedMarkerEnd = edge.markerEnd;
    if (edge.data?.originalMarkerEnd) {
      normalizedMarkerEnd = {
        ...edge.data.originalMarkerEnd,
        color: originalStroke
      };
    } else if (edge.markerEnd && typeof edge.markerEnd === 'object') {
      normalizedMarkerEnd = {
        ...edge.markerEnd,
        color: originalStroke
      };
    } else if (!edge.markerEnd) {
      // Se não tem marker, usar padrão
      normalizedMarkerEnd = {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: originalStroke,
      };
    }

    // Construir marker start normalizado
    let normalizedMarkerStart = edge.markerStart;
    if (edge.data?.originalMarkerStart && edge.data.originalMarkerStart !== null) {
      normalizedMarkerStart = {
        ...edge.data.originalMarkerStart,
        color: originalStroke
      };
    } else if (edge.markerStart && typeof edge.markerStart === 'object') {
      normalizedMarkerStart = {
        ...edge.markerStart,
        color: originalStroke
      };
    }

    // Construir label style normalizado
    let normalizedLabelStyle = edge.labelStyle;
    if (edge.data?.originalLabelStyle) {
      normalizedLabelStyle = edge.data.originalLabelStyle;
    } else if (!edge.labelStyle && edge.label) {
      normalizedLabelStyle = { fill: originalStroke };
    }

    // Normalizar handles para garantir conexão
    const normalizedSourceHandle = edge.sourceHandle || null;
    const normalizedTargetHandle = edge.targetHandle || null;

    const { isFocused: _savedFocus, onFocus: _savedOnFocus, ...edgeDataRest } = edge.data || {};

    return {
      ...edge,
      type: normalizedType,
      animated: originalAnimated,
      style: normalizedStyle,
      markerEnd: normalizedMarkerEnd,
      markerStart: normalizedMarkerStart,
      labelStyle: normalizedLabelStyle,
      selected: false,
      sourceHandle: normalizedSourceHandle,
      targetHandle: normalizedTargetHandle,
      zIndex: 5,
      data: {
        ...edgeDataRest,
        _viewerNormalized: true,
        _isViewMode: true,
        isFocused: false,
        canBeDragged: false,
        isDragging: false,
        controlPoints: edge.data?.controlPoints || [],
      }
    };
  });
};