// utils/edgeNormalization.ts
import type { Edge } from 'reactflow';
import { MarkerType } from 'reactflow';

export const normalizeEdgesForViewing = (edges: Edge[]) => {
  return edges.map((edge) => {
    // Preservar valores originais
    const originalStroke = edge.data?.originalStroke || edge.style?.stroke || '#374151';
    const originalStrokeWidth = edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2;
    const originalOpacity = edge.data?.originalOpacity || edge.style?.opacity || 1;
    
    // CORREÇÃO PRINCIPAL: Preservar o tipo original da edge, especialmente draggableStep
    const originalType = edge.data?.originalType || edge.type || 'smoothstep';
    
    // ✅ CRÍTICO: Se a edge é do tipo 'draggableStep', mantê-la assim
    let normalizedType = originalType;
    if (edge.type === 'draggableStep' || originalType === 'draggableStep') {
      normalizedType = 'draggableStep';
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

    return {
      ...edge,
      type: normalizedType, // ✅ USAR O TIPO CORRETO (preserva draggableStep)
      animated: originalAnimated,
      style: normalizedStyle,
      markerEnd: normalizedMarkerEnd,
      markerStart: normalizedMarkerStart,
      labelStyle: normalizedLabelStyle,
      selected: false, // Garantir que não esteja selecionado
      // Garantir que os handles estejam definidos corretamente
      sourceHandle: normalizedSourceHandle,
      targetHandle: normalizedTargetHandle,
      zIndex: 5, // NOVO: Z-index para conexões
      // Preservar dados originais para referência
      data: {
        ...edge.data,
        _viewerNormalized: true,
        // ✅ Preservar dados específicos do draggableStep
        controlPoints: edge.data?.controlPoints || [],
        canBeDragged: normalizedType === 'draggableStep',
        isDragging: false
      }
    };
  });
};