// src/components/edges/SmartEdge.tsx
// Edge inteligente com 3 pontos de controle para reconexão de handles

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { EdgeLabelRenderer, useReactFlow } from 'reactflow';
import type { EdgeProps, Node } from 'reactflow';

import {
  calculateEdgePath,
  calculatePolyline,
  polylineToPath,
  DEFAULT_MARKER_OFFSET,
  snapEndpointToNodeBorder,
  type HandleId,
  type Point,
} from '../../utils/edge/pathCalculation';

import {
  calculateBlockedHandles,
  calculateHandlePositions,
  findClosestHandle,
  getConnectionSide,
  calculateHandlesFromDrag,
  calculateP2BlockedHandles,
  type HandlePositions,
} from '../../utils/edge/handleCalculation';

import { calculateArrowAngle, calculateLabelPosition, getHandlePosition } from '../../utils/edge/edgeUtils';

// ===========================
// TIPOS
// ===========================

interface SmartEdgeData {
  connectionSide?: 'top' | 'bottom' | 'side';
  isFocused?: boolean;
  onFocus?: (id: string) => void;
  _isViewMode?: boolean;
  _viewerNormalized?: boolean;
  label?: string;
  labelColor?: string;
  labelFontSize?: number;
  labelBold?: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
  // Backup de waypoints legados (se migrado do sistema antigo)
  legacyWaypoints?: Array<{ x: number; y: number; id: string }>;
}

interface SmartEdgeProps extends EdgeProps {
  data?: SmartEdgeData;
}

type DragPoint = 'p1' | 'p2' | 'p3' | null;

// ===========================
// CONSTANTES
// ===========================

const DRAG_THRESHOLD = 50;
const DIRECTION_THRESHOLD = 40;

const COLORS = {
  default: '#4ecdc4',
  dragging: '#ff4757',
  p1p3: '#3498db',
  p1p3Active: '#2980b9',
  preview: '#6b7280',
  valid: '#10b981',
  blocked: '#ef4444',
  source: '#9b59b6',
  target: '#2ecc71',
  lateral: '#ffaa00',
  vertical: '#00ff88',
};

// ===========================
// COMPONENTE PRINCIPAL
// ===========================

const parseLabelFontSize = (value: unknown): number | undefined => {
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value.replace(/px|em|rem|\s/g, ''));
    return Number.isNaN(parsed) ? undefined : Math.round(parsed);
  }
  return undefined;
};

export const SmartEdge: React.FC<SmartEdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  source,
  target,
  sourceHandleId,
  targetHandleId,
  label,
  labelStyle = {},
  data = {},
  markerEnd,
  style = {},
  selected,
}) => {
  const { setEdges, getNode, screenToFlowPosition } = useReactFlow();
  
  // Estados de drag
  const [isDragging, setIsDragging] = useState(false);
  const [dragPoint, setDragPoint] = useState<DragPoint>(null);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
  const [previewHandles, setPreviewHandles] = useState<{ source: HandleId | null; target: HandleId | null }>({
    source: null,
    target: null,
  });
  const [blockedHandles, setBlockedHandles] = useState<{ source: HandleId[]; target: HandleId[] }>({
    source: [],
    target: [],
  });
  
  const resolvedLabel = useMemo(() => {
    const fromData = typeof data.label === 'string' ? data.label : '';
    const fromProp = typeof label === 'string' ? label : '';
    return fromData || fromProp;
  }, [data.label, label]);

  const resolvedLabelStyles = useMemo(() => ({
    fontSize: data.labelFontSize ?? parseLabelFontSize(labelStyle.fontSize) ?? 14,
    color: data.labelColor ?? (typeof labelStyle.fill === 'string' ? labelStyle.fill : '#374151'),
    bold: data.labelBold ?? (labelStyle.fontWeight === 'bold' || labelStyle.fontWeight === 600),
    italic: data.labelItalic ?? labelStyle.fontStyle === 'italic',
    underline: data.labelUnderline ?? labelStyle.textDecoration === 'underline',
  }), [data, labelStyle]);

  // Estados para edição de label
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(resolvedLabel);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Refs
  const dragStartRef = useRef<Point>({ x: 0, y: 0 });
  const activePointerIdRef = useRef<number | null>(null);
  
  // Props derivadas
  // Modo visualização: sem controles de edição
  const isViewMode = Boolean(data._isViewMode || data._viewerNormalized);
  const isEditable = !isViewMode;
  const isFocused = isEditable && (selected || data.isFocused || false);
  const onFocus = isEditable ? data.onFocus : undefined;
  const connectionSide = data.connectionSide || 'side';
  
  const markerSize = useMemo(() => {
    if (markerEnd && typeof markerEnd === 'object' && markerEnd !== null && 'width' in markerEnd) {
      return Number((markerEnd as { width?: number }).width) || DEFAULT_MARKER_OFFSET;
    }
    return DEFAULT_MARKER_OFFSET;
  }, [markerEnd]);
  
  // Handle IDs com fallback
  const srcHandleId = (sourceHandleId as HandleId) || 'right';
  const tgtHandleId = (targetHandleId as HandleId) || 'left';
  
  // Obter nós
  const sourceNode = getNode(source) as Node | undefined;
  const targetNode = getNode(target) as Node | undefined;
  
  // ===========================
  // CÁLCULO DO PATH
  // ===========================
  
  const { edgePath, points, polyline } = useMemo(() => {
    const srcPos = getHandlePosition(sourceNode ?? null, srcHandleId);
    const tgtPos = getHandlePosition(targetNode ?? null, tgtHandleId);

    let sx = srcPos?.x ?? sourceX;
    let sy = srcPos?.y ?? sourceY;
    let tx = tgtPos?.x ?? targetX;
    let ty = tgtPos?.y ?? targetY;

    const isSourceVertical = srcHandleId === 'top' || srcHandleId === 'bottom';
    const isTargetVertical = tgtHandleId === 'top' || tgtHandleId === 'bottom';
    const isOppositeLateral =
      !isSourceVertical &&
      !isTargetVertical &&
      srcHandleId !== tgtHandleId;

    if (isOppositeLateral && Math.abs(sy - ty) <= 30) {
      ty = sy;
    }

    return calculateEdgePath(
      sx,
      sy,
      tx,
      ty,
      srcHandleId,
      tgtHandleId,
      sourceNode,
      targetNode,
      markerSize
    );
  }, [sourceX, sourceY, targetX, targetY, srcHandleId, tgtHandleId, sourceNode, targetNode, markerSize]);
  
  // Posição do label
  const labelPosition = useMemo(() => calculateLabelPosition(polyline), [polyline]);
  
  // ===========================
  // HANDLERS DE EVENTOS
  // ===========================
  
  const handleEdgeClick = useCallback((e: React.MouseEvent) => {
    if (!isEditable) return;
    e.stopPropagation();
    if (onFocus) {
      onFocus(id);
    }
  }, [id, onFocus, isEditable]);
  
  const createPointerDownHandler = useCallback((point: DragPoint) => (e: React.PointerEvent) => {
    if (!isEditable) return;
    e.stopPropagation();
    e.preventDefault();
    activePointerIdRef.current = e.pointerId ?? null;
    if (e.currentTarget?.setPointerCapture && e.pointerId != null) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setIsDragging(true);
    setDragPoint(point);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setDragOffset({ x: 0, y: 0 });
  }, [isEditable]);
  
  const handleP1PointerDown = useMemo(() => createPointerDownHandler('p1'), [createPointerDownHandler]);
  const handleP2PointerDown = useMemo(() => createPointerDownHandler('p2'), [createPointerDownHandler]);
  const handleP3PointerDown = useMemo(() => createPointerDownHandler('p3'), [createPointerDownHandler]);
  
  // ===========================
  // EFEITO DE DRAG
  // ===========================
  
  useEffect(() => {
    if (!isDragging || !isEditable) return;
    
    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setDragOffset({ x: dx, y: dy });
      
      const distFromOriginal = Math.sqrt(dx * dx + dy * dy);
      
      if (distFromOriginal > DRAG_THRESHOLD) {
        const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
        
        if (dragPoint === 'p1') {
          // Reconexão do source
          const sourceHandlePositions = calculateHandlePositions(sourceNode);
          const sourceBlocked = calculateBlockedHandles(sourceNode, targetNode, true);
          const targetBlocked = calculateBlockedHandles(targetNode, sourceNode, false);
          
          if (sourceHandlePositions) {
            const newSourceHandle = findClosestHandle(flowPos.x, flowPos.y, sourceHandlePositions, sourceBlocked);
            setPreviewHandles({ source: newSourceHandle, target: null });
          }
          setBlockedHandles({ source: sourceBlocked, target: targetBlocked });
          
        } else if (dragPoint === 'p3') {
          // Reconexão do target
          const targetHandlePositions = calculateHandlePositions(targetNode);
          const sourceBlocked = calculateBlockedHandles(sourceNode, targetNode, true);
          const targetBlocked = calculateBlockedHandles(targetNode, sourceNode, false);
          
          if (targetHandlePositions) {
            const newTargetHandle = findClosestHandle(flowPos.x, flowPos.y, targetHandlePositions, targetBlocked);
            setPreviewHandles({ source: null, target: newTargetHandle });
          }
          setBlockedHandles({ source: sourceBlocked, target: targetBlocked });
          
        } else if (dragPoint === 'p2') {
          // Reconexão de ambos (baseado na direção)
          const { sourceHandle, targetHandle } = calculateHandlesFromDrag(dx, dy, DIRECTION_THRESHOLD);
          const blocked = calculateP2BlockedHandles(dx, dy, DIRECTION_THRESHOLD);
          
          setPreviewHandles({ source: sourceHandle, target: targetHandle });
          setBlockedHandles(blocked);
        }
      } else {
        setPreviewHandles({ source: null, target: null });
        setBlockedHandles({ source: [], target: [] });
      }
    };
    
    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      
      if (dragPoint === 'p2') {
        // Ponto central
        const { sourceHandle, targetHandle, connectionSide: newConnectionSide } = calculateHandlesFromDrag(dx, dy, DIRECTION_THRESHOLD);
        
        setEdges(edges => edges.map(edge => {
          if (edge.id === id) {
            return {
              ...edge,
              type: 'smartEdge', // Garantir que mantém o tipo correto
              sourceHandle,
              targetHandle,
              data: {
                ...edge.data,
                connectionSide: newConnectionSide
              }
            };
          }
          return edge;
        }));
        
      } else if (dragPoint === 'p1') {
        // Reconectar source
        const sourceHandlePositions = calculateHandlePositions(sourceNode);
        const sourceBlocked = calculateBlockedHandles(sourceNode, targetNode, true);
        
        if (sourceHandlePositions) {
          const newSourceHandle = findClosestHandle(flowPos.x, flowPos.y, sourceHandlePositions, sourceBlocked);
          
          setEdges(edges => edges.map(edge => {
            if (edge.id === id) {
              const currentTargetHandle = edge.targetHandle as HandleId;
              const newConnectionSide = getConnectionSide(newSourceHandle, currentTargetHandle);
              
              return {
                ...edge,
                type: 'smartEdge', // Garantir que mantém o tipo correto
                sourceHandle: newSourceHandle,
                data: {
                  ...edge.data,
                  connectionSide: newConnectionSide
                }
              };
            }
            return edge;
          }));
        }
        
      } else if (dragPoint === 'p3') {
        // Reconectar target
        const targetHandlePositions = calculateHandlePositions(targetNode);
        const targetBlocked = calculateBlockedHandles(targetNode, sourceNode, false);
        
        if (targetHandlePositions) {
          const newTargetHandle = findClosestHandle(flowPos.x, flowPos.y, targetHandlePositions, targetBlocked);
          
          setEdges(edges => edges.map(edge => {
            if (edge.id === id) {
              const currentSourceHandle = edge.sourceHandle as HandleId;
              const newConnectionSide = getConnectionSide(currentSourceHandle, newTargetHandle);
              
              return {
                ...edge,
                type: 'smartEdge', // Garantir que mantém o tipo correto
                targetHandle: newTargetHandle,
                data: {
                  ...edge.data,
                  connectionSide: newConnectionSide
                }
              };
            }
            return edge;
          }));
        }
      }
      
      // Focar na edge após mover (com timeout para garantir que o React processou o setEdges)
      if (onFocus) {
        setTimeout(() => {
          onFocus(id);
        }, 0);
      }
      
      resetDragState();
    };
    
    const handlePointerCancel = () => {
      resetDragState();
    };
    
    const resetDragState = () => {
      setIsDragging(false);
      setDragPoint(null);
      setDragOffset({ x: 0, y: 0 });
      setPreviewHandles({ source: null, target: null });
      setBlockedHandles({ source: [], target: [] });
      activePointerIdRef.current = null;
    };
    
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('blur', handlePointerCancel);
    
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('blur', handlePointerCancel);
    };
  }, [isDragging, dragPoint, id, setEdges, source, target, sourceNode, targetNode, screenToFlowPosition, onFocus, isEditable]);
  
  // ===========================
  // POSIÇÕES DURANTE DRAG
  // ===========================
  
  const draggedPoints = useMemo(() => {
    if (!isDragging) return points;
    
    if (dragPoint === 'p1') {
      return {
        p1: { x: points.p1.x + dragOffset.x, y: points.p1.y + dragOffset.y },
        p2: points.p2,
        p3: points.p3
      };
    } else if (dragPoint === 'p3') {
      return {
        p1: points.p1,
        p2: points.p2,
        p3: { x: points.p3.x + dragOffset.x, y: points.p3.y + dragOffset.y }
      };
    } else {
      // p2: move todos os pontos
      return {
        p1: { x: points.p1.x + dragOffset.x, y: points.p1.y + dragOffset.y },
        p2: { x: points.p2.x + dragOffset.x, y: points.p2.y + dragOffset.y },
        p3: { x: points.p3.x + dragOffset.x, y: points.p3.y + dragOffset.y }
      };
    }
  }, [points, isDragging, dragOffset, dragPoint]);
  
  const draggedPath = useMemo(() => {
    if (!isDragging) return edgePath;
    
    // Criar curva suave durante o drag
    return `M ${sourceX} ${sourceY} 
            C ${draggedPoints.p1.x} ${draggedPoints.p1.y},
              ${draggedPoints.p3.x} ${draggedPoints.p3.y},
              ${targetX} ${targetY}`;
  }, [isDragging, sourceX, sourceY, targetX, targetY, draggedPoints, edgePath]);
  
  // ===========================
  // PREVIEW PATH
  // ===========================
  
  const previewEdgePath = useMemo(() => {
    if (!isDragging || (!previewHandles.source && !previewHandles.target)) return null;
    
    const previewSourceHandle = previewHandles.source || srcHandleId;
    const previewTargetHandle = previewHandles.target || tgtHandleId;
    
    const previewPolyline = snapEndpointToNodeBorder(
      calculatePolyline(
        sourceX,
        sourceY,
        targetX,
        targetY,
        previewSourceHandle,
        previewTargetHandle,
        sourceNode,
        targetNode
      ),
      targetNode,
      previewTargetHandle,
      'end'
    );
    
    return polylineToPath(previewPolyline);
  }, [isDragging, previewHandles, sourceX, sourceY, targetX, targetY, srcHandleId, tgtHandleId, sourceNode, targetNode, markerSize]);
  
  // ===========================
  // POSIÇÕES DE HANDLES PARA PREVIEW
  // ===========================
  
  const previewHandlePositions = useMemo(() => {
    if (!isDragging || (!previewHandles.source && !previewHandles.target)) {
      return { source: null, target: null };
    }
    
    let sourcePos: Point | null = null;
    let targetPos: Point | null = null;
    
    if (previewHandles.source && sourceNode) {
      const positions = calculateHandlePositions(sourceNode);
      if (positions) {
        sourcePos = positions[previewHandles.source];
      }
    }
    
    if (previewHandles.target && targetNode) {
      const positions = calculateHandlePositions(targetNode);
      if (positions) {
        targetPos = positions[previewHandles.target];
      }
    }
    
    return { source: sourcePos, target: targetPos };
  }, [isDragging, previewHandles, sourceNode, targetNode]);
  
  const allHandlesPositions = useMemo(() => {
    if (!isDragging) return { source: null, target: null };
    
    return {
      source: calculateHandlePositions(sourceNode),
      target: calculateHandlePositions(targetNode)
    };
  }, [isDragging, sourceNode, targetNode]);
  
  // ===========================
  // ESTADO VISUAL
  // ===========================
  
  const visualState = useMemo(() => {
    if (!isDragging) return { color: COLORS.default, direction: '', isCenter: false };
    
    const distanceFromCenter = dragOffset.y;
    const threshold = 50;
    
    if (Math.abs(distanceFromCenter) < threshold) {
      return {
        color: COLORS.lateral,
        direction: '↔ LATERAL',
        isCenter: true
      };
    }
    
    return {
      color: COLORS.vertical,
      direction: distanceFromCenter < 0 ? '↑ TOPO' : '↓ BAIXO',
      isCenter: false
    };
  }, [isDragging, dragOffset]);
  
  const lineColor = isDragging ? visualState.color : ((isEditable && selected) ? '#3b82f6' : (style.stroke as string) || COLORS.default);
  
  // ===========================
  // HANDLERS DE LABEL
  // ===========================
  
  const handleLabelDoubleClick = useCallback((e: React.MouseEvent) => {
    if (!isEditable) return;
    e.stopPropagation();
    e.preventDefault();
    setIsEditing(true);
    setEditingText(resolvedLabel);
  }, [resolvedLabel, isEditable]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setEditingText(e.target.value);
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditingText(resolvedLabel);
    }
  };
  
  const handleSave = () => {
    setEdges(edges => edges.map(edge =>
      edge.id === id
        ? { ...edge, label: editingText, data: { ...edge.data, label: editingText } }
        : edge
    ));
    setIsEditing(false);
  };
  
  const handleBlur = () => handleSave();
  
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);
  
  // ===========================
  // UTILITÁRIOS
  // ===========================
  
  const getTextWidth = (text: string, fontSize: number) => text.length * fontSize * 0.6;
  
  // Calcular ângulo da seta
  const arrowAngle = useMemo(() => {
    const prevPoint = polyline.length > 1 ? polyline[polyline.length - 2] : { x: sourceX, y: sourceY };
    return calculateArrowAngle(targetX, targetY, prevPoint.x, prevPoint.y, tgtHandleId, connectionSide);
  }, [polyline, targetX, targetY, sourceX, sourceY, tgtHandleId, connectionSide]);
  
  // ===========================
  // RENDER DE HANDLES DURANTE DRAG
  // ===========================
  
  const renderHandleIndicators = (
    positions: HandlePositions | null,
    blocked: HandleId[],
    selected: HandleId | null,
    prefix: string
  ) => {
    if (!positions) return null;
    
    return Object.entries(positions).map(([handleId, pos]) => {
      const isBlocked = blocked.includes(handleId as HandleId);
      const isSelected = selected === handleId;
      const color = isBlocked ? COLORS.blocked : COLORS.valid;
      
      if (isSelected) return null; // Será renderizado com animação
      
      return (
        <g key={`${prefix}-${handleId}`}>
          <circle
            cx={pos.x}
            cy={pos.y}
            r={10}
            fill="none"
            stroke={color}
            strokeWidth={2}
            opacity={0.6}
          />
          <circle
            cx={pos.x}
            cy={pos.y}
            r={5}
            fill={color}
            opacity={0.4}
          />
        </g>
      );
    });
  };
  
  // ===========================
  // RENDER
  // ===========================
  
  return (
    <g>
      {/* Linha de preview (tracejada cinza) */}
      {previewEdgePath && isDragging && (
        <path
          d={previewEdgePath}
          fill="none"
          stroke={COLORS.preview}
          strokeWidth={2}
          strokeDasharray="8,4"
          opacity={0.7}
        />
      )}
      
      {/* Linha fantasma (original) durante drag */}
      {isDragging && (
        <path
          d={edgePath}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={1}
          strokeDasharray="4,4"
        />
      )}
      
      {/* Linha invisível grossa para facilitar clique (somente no editor) */}
      <path
        d={draggedPath}
        fill="none"
        stroke="transparent"
        strokeWidth={20}
        style={{ cursor: isEditable ? 'pointer' : 'default', pointerEvents: isEditable ? 'all' : 'none' }}
        onClick={handleEdgeClick}
      />
      
      {/* Linha principal */}
      <path
        d={draggedPath}
        fill="none"
        stroke={lineColor}
        strokeWidth={(isEditable && selected) ? 3 : 2}
        strokeDasharray={isDragging ? '6,4' : 'none'}
        style={{ cursor: 'pointer', pointerEvents: 'none' }}
        markerEnd={markerEnd}
      />
      
      {/* Seta no destino (se não usando markerEnd) */}
      {!markerEnd && !isDragging && (
        <polygon
          points={`${targetX},${targetY} ${targetX - 8},${targetY - 4} ${targetX - 8},${targetY + 4}`}
          fill={lineColor}
          transform={`rotate(${arrowAngle}, ${targetX}, ${targetY})`}
        />
      )}
      
      {/* PONTO 1 - 25% (azul - arrasta SOURCE) */}
      {isEditable && isFocused && (
        <circle
          cx={draggedPoints.p1.x}
          cy={draggedPoints.p1.y}
          r={8}
          fill={dragPoint === 'p1' ? COLORS.p1p3Active : COLORS.p1p3}
          stroke="#fff"
          strokeWidth={2}
          className="nodrag nopan"
          style={{ cursor: isDragging && dragPoint === 'p1' ? 'grabbing' : 'grab', pointerEvents: 'all' }}
          onPointerDown={handleP1PointerDown}
        />
      )}
      
      {/* PONTO 2 - CENTRO - 50% (vermelho - arrastável) */}
      {isEditable && isFocused && (
        <circle
          cx={draggedPoints.p2.x}
          cy={draggedPoints.p2.y}
          r={10}
          fill={isDragging ? COLORS.dragging : '#e74c3c'}
          stroke={visualState.isCenter ? COLORS.lateral : (isDragging ? COLORS.vertical : '#fff')}
          strokeWidth={isDragging ? 3 : 2}
          className="nodrag nopan"
          style={{ cursor: isDragging ? 'grabbing' : 'grab', pointerEvents: 'all' }}
          onPointerDown={handleP2PointerDown}
        />
      )}
      
      {/* PONTO 3 - 75% (azul - arrasta TARGET) */}
      {isEditable && isFocused && (
        <circle
          cx={draggedPoints.p3.x}
          cy={draggedPoints.p3.y}
          r={8}
          fill={dragPoint === 'p3' ? COLORS.p1p3Active : COLORS.p1p3}
          stroke="#fff"
          strokeWidth={2}
          className="nodrag nopan"
          style={{ cursor: isDragging && dragPoint === 'p3' ? 'grabbing' : 'grab', pointerEvents: 'all' }}
          onPointerDown={handleP3PointerDown}
        />
      )}
      
      {/* Handle de origem (roxo) — somente no editor */}
      {isEditable && (
      <circle
        cx={sourceX}
        cy={sourceY}
        r={5}
        fill={COLORS.source}
        stroke="#fff"
        strokeWidth={1}
      />
      )}
      
      {/* Indicadores de handles durante drag de P1 */}
      {isDragging && dragPoint === 'p1' && renderHandleIndicators(
        allHandlesPositions.source,
        blockedHandles.source,
        previewHandles.source,
        'source'
      )}
      
      {/* Indicadores de handles durante drag de P3 */}
      {isDragging && dragPoint === 'p3' && renderHandleIndicators(
        allHandlesPositions.target,
        blockedHandles.target,
        previewHandles.target,
        'target'
      )}
      
      {/* Indicadores de handles durante drag de P2 */}
      {isDragging && dragPoint === 'p2' && (
        <>
          {renderHandleIndicators(
            allHandlesPositions.source,
            blockedHandles.source,
            previewHandles.source,
            'p2-source'
          )}
          {renderHandleIndicators(
            allHandlesPositions.target,
            blockedHandles.target,
            previewHandles.target,
            'p2-target'
          )}
        </>
      )}
      
      {/* Highlight animado no handle source de preview */}
      {previewHandlePositions.source && isDragging && (
        <>
          <circle
            cx={previewHandlePositions.source.x}
            cy={previewHandlePositions.source.y}
            r={15}
            fill="none"
            stroke={blockedHandles.source.includes(previewHandles.source!) ? COLORS.blocked : COLORS.valid}
            strokeWidth={3}
            opacity={0.8}
          >
            <animate attributeName="r" values="12;18;12" dur="1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1s" repeatCount="indefinite" />
          </circle>
          <circle
            cx={previewHandlePositions.source.x}
            cy={previewHandlePositions.source.y}
            r={8}
            fill={blockedHandles.source.includes(previewHandles.source!) ? COLORS.blocked : COLORS.valid}
            opacity={0.3}
          />
        </>
      )}
      
      {/* Handle de destino (verde) — somente no editor */}
      {isEditable && (
      <circle
        cx={targetX}
        cy={targetY}
        r={5}
        fill={COLORS.target}
        stroke="#fff"
        strokeWidth={1}
      />
      )}
      
      {/* Highlight animado no handle target de preview */}
      {previewHandlePositions.target && isDragging && (
        <>
          <circle
            cx={previewHandlePositions.target.x}
            cy={previewHandlePositions.target.y}
            r={15}
            fill="none"
            stroke={blockedHandles.target.includes(previewHandles.target!) ? COLORS.blocked : COLORS.valid}
            strokeWidth={3}
            opacity={0.8}
          >
            <animate attributeName="r" values="12;18;12" dur="1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1s" repeatCount="indefinite" />
          </circle>
          <circle
            cx={previewHandlePositions.target.x}
            cy={previewHandlePositions.target.y}
            r={8}
            fill={blockedHandles.target.includes(previewHandles.target!) ? COLORS.blocked : COLORS.valid}
            opacity={0.3}
          />
        </>
      )}
      
      {/* Indicador de direção */}
      {isDragging && Math.abs(dragOffset.y) > 20 && (
        <g>
          <rect
            x={draggedPoints.p2.x - 50}
            y={draggedPoints.p2.y - 40}
            width={100}
            height={24}
            rx={4}
            fill={visualState.color}
          />
          <text
            x={draggedPoints.p2.x}
            y={draggedPoints.p2.y - 24}
            textAnchor="middle"
            fill="#1a1a2e"
            fontSize="12"
            fontWeight="bold"
          >
            {visualState.direction}
          </text>
        </g>
      )}
      
      {/* Label */}
      {resolvedLabel.length > 0 && !isEditing && (() => {
        const fontSize = resolvedLabelStyles.fontSize;
        const textWidth = getTextWidth(resolvedLabel, fontSize);
        const paddingX = fontSize * 0.5;
        const paddingY = fontSize * 0.25;
        const boxWidth = textWidth + paddingX * 2;
        const boxHeight = fontSize + paddingY * 2;

        return (
          <g transform={`translate(${labelPosition.x}, ${labelPosition.y})`}>
            <rect
              x={-boxWidth / 2}
              y={-boxHeight / 2}
              width={boxWidth}
              height={boxHeight}
              fill="rgba(255, 255, 255, 0.95)"
              stroke="rgba(0,0,0,0.1)"
              strokeWidth={1}
              rx={4}
              style={{ cursor: isEditable ? 'pointer' : 'default' }}
              onDoubleClick={isEditable ? handleLabelDoubleClick : undefined}
            />
            <text
              x={0}
              y={0}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fontSize}
              fill={resolvedLabelStyles.color}
              fontWeight={resolvedLabelStyles.bold ? 'bold' : 'normal'}
              fontStyle={resolvedLabelStyles.italic ? 'italic' : 'normal'}
              textDecoration={resolvedLabelStyles.underline ? 'underline' : 'none'}
              style={{ userSelect: 'none', cursor: isEditable ? 'pointer' : 'default' }}
              onDoubleClick={isEditable ? handleLabelDoubleClick : undefined}
            >
              {resolvedLabel}
            </text>
          </g>
        );
      })()}

      {/* Editor inline de label */}
      {isEditable && isEditing && (
        <EdgeLabelRenderer>
          <div style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y}px)`,
            zIndex: 1000,
            pointerEvents: 'all',
          }}>
            <input
              ref={inputRef}
              type="text"
              value={editingText}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              style={{
                padding: '4px 8px',
                fontSize: resolvedLabelStyles.fontSize,
                color: resolvedLabelStyles.color,
                backgroundColor: 'white',
                border: '2px solid #3B82F6',
                borderRadius: '4px',
                outline: 'none',
                minWidth: '100px',
                textAlign: 'center',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              placeholder="Digite o texto..."
            />
          </div>
        </EdgeLabelRenderer>
      )}
    </g>
  );
};

export default SmartEdge;
