// src/utils/edge/edgeUtils.ts
// Utilitários gerais para cálculos de edges

import type { Node } from 'reactflow';
import type { HandleId, HandlePosition } from './handleCalculation';
import { getNodeDimensions } from '../nodeDimensions';

export interface Point {
  x: number;
  y: number;
}

/**
 * Calcula a distância euclidiana entre dois pontos
 */
export const distanceBetweenPoints = (p1: Point, p2: Point): number => {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
};

/**
 * Calcula o ponto médio entre dois pontos
 */
export const midpoint = (p1: Point, p2: Point): Point => {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
  };
};

/**
 * Verifica se dois nós estão aproximadamente alinhados (para auto-alinhamento)
 */
export const areNodesAligned = (
  node1: Node | null | undefined,
  node2: Node | null | undefined,
  threshold: number = 30
): { horizontally: boolean; vertically: boolean } => {
  if (!node1 || !node2) {
    return { horizontally: false, vertically: false };
  }

  const { width: node1Width, height: node1Height } = getNodeDimensions(node1);
  const { width: node2Width, height: node2Height } = getNodeDimensions(node2);

  const node1CenterX = node1.position.x + node1Width / 2;
  const node1CenterY = node1.position.y + node1Height / 2;
  const node2CenterX = node2.position.x + node2Width / 2;
  const node2CenterY = node2.position.y + node2Height / 2;

  return {
    horizontally: Math.abs(node1CenterY - node2CenterY) < threshold,
    vertically: Math.abs(node1CenterX - node2CenterX) < threshold
  };
};

/**
 * Calcula a posição do handle específico de um nó
 */
export const getHandlePosition = (
  node: Node | null | undefined,
  handleId: HandleId
): HandlePosition | null => {
  if (!node) return null;

  const nodePos = node.positionAbsolute || node.position;
  const { width, height } = getNodeDimensions(node);
  const centerX = nodePos.x + width / 2;
  const centerY = nodePos.y + height / 2;

  switch (handleId) {
    case 'top':
      return { x: centerX, y: nodePos.y };
    case 'right':
      return { x: nodePos.x + width, y: centerY };
    case 'bottom':
      return { x: centerX, y: nodePos.y + height };
    case 'left':
      return { x: nodePos.x, y: centerY };
    default:
      return { x: centerX, y: centerY };
  }
};

/**
 * Calcula o ângulo da seta no destino
 */
export const calculateArrowAngle = (
  targetX: number,
  targetY: number,
  prevPointX: number,
  prevPointY: number,
  handleId: HandleId,
  connectionSide: string
): number => {
  const isVertical = handleId === 'top' || handleId === 'bottom';
  
  if (isVertical) {
    const yDirection = connectionSide === 'top' ? -1 : 1;
    return Math.atan2(yDirection, 0) * 180 / Math.PI;
  }
  
  return Math.atan2(
    targetY - prevPointY,
    targetX - prevPointX
  ) * 180 / Math.PI;
};

/**
 * Gera um ID único para edges
 */
export const generateEdgeId = (source: string, target: string): string => {
  return `${source}-${target}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Determina se os handles são verticais
 */
export const isVerticalHandle = (handleId: HandleId): boolean => {
  return handleId === 'top' || handleId === 'bottom';
};

/**
 * Determina se os handles são laterais
 */
export const isLateralHandle = (handleId: HandleId): boolean => {
  return handleId === 'left' || handleId === 'right';
};

/**
 * Converte posição de tela para posição do flow
 * (wrapper para uso quando screenToFlowPosition não está disponível)
 */
export const screenToFlow = (
  screenX: number,
  screenY: number,
  transform: { x: number; y: number; zoom: number }
): Point => {
  return {
    x: (screenX - transform.x) / transform.zoom,
    y: (screenY - transform.y) / transform.zoom
  };
};

/**
 * Calcula a posição do label no centro da edge
 */
export const calculateLabelPosition = (polyline: Point[]): Point => {
  if (polyline.length === 0) {
    return { x: 0, y: 0 };
  }

  if (polyline.length === 1) {
    return polyline[0];
  }

  // Calcular comprimento total
  let totalLength = 0;
  const segLengths: number[] = [];
  
  for (let i = 0; i < polyline.length - 1; i++) {
    const len = distanceBetweenPoints(polyline[i], polyline[i + 1]);
    segLengths.push(len);
    totalLength += len;
  }

  // Encontrar o ponto médio
  const targetDist = totalLength / 2;
  let accDist = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const len = segLengths[i];
    if (accDist + len >= targetDist) {
      const remaining = targetDist - accDist;
      const ratio = len === 0 ? 0 : remaining / len;
      return {
        x: polyline[i].x + (polyline[i + 1].x - polyline[i].x) * ratio,
        y: polyline[i].y + (polyline[i + 1].y - polyline[i].y) * ratio
      };
    }
    accDist += len;
  }

  return polyline[polyline.length - 1];
};

/**
 * Verifica se uma conexão é válida (não passa por trás dos nós)
 */
export const isValidConnection = (
  source: string,
  target: string,
  _sourceHandle: HandleId,
  targetHandle: HandleId,
  getNode: (id: string) => Node | undefined
): boolean => {
  // Não permitir auto-conexão
  if (source === target) return false;

  const sourceNode = getNode(source);
  const targetNode = getNode(target);

  if (!sourceNode || !targetNode) return true; // Se não encontrar nós, permite

  // Importar a função de cálculo de handles bloqueados
  const { calculateBlockedHandles } = require('./handleCalculation');
  const blockedHandles = calculateBlockedHandles(targetNode, sourceNode, false);

  return !blockedHandles.includes(targetHandle);
};

/**
 * Calcula estado visual durante o arraste
 */
export const calculateVisualState = (
  isDragging: boolean,
  dragOffsetY: number,
  centerLineY: number,
  currentY: number,
  threshold: number = 50
): { color: string; direction: string; isCenter: boolean } => {
  if (!isDragging) {
    return { color: '#4ecdc4', direction: '', isCenter: false };
  }

  const draggedY = currentY + dragOffsetY;
  const distanceFromCenter = draggedY - centerLineY;

  if (Math.abs(distanceFromCenter) < threshold) {
    return {
      color: '#ffaa00',
      direction: '↔ LATERAL',
      isCenter: true
    };
  }

  return {
    color: '#00ff88',
    direction: distanceFromCenter < 0 ? '↑ TOPO' : '↓ BAIXO',
    isCenter: false
  };
};
