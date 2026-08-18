// src/utils/edge/pathCalculation.ts
// Cálculo inteligente de rotas para edges

import type { Node } from 'reactflow';
import { getNodeVisualDimensions, isContainerNode, getNodeBorderBounds } from '../nodeDimensions';

export interface Point {
  x: number;
  y: number;
}

export interface Polyline {
  points: Point[];
  path: string;
}

export type HandleId = 'top' | 'right' | 'bottom' | 'left';

/**
 * Constrói pontos em posições específicas ao longo de uma polyline
 * @param polyline Array de pontos que formam a linha
 * @param ratios Array de posições relativas (0-1) para os pontos
 * @returns Objeto com p1, p2, p3 nas posições especificadas
 */
export const buildPointsOnPolyline = (
  polyline: Point[],
  ratios: [number, number, number]
): { p1: Point; p2: Point; p3: Point } => {
  const segLengths: number[] = [];
  let total = 0;
  
  for (let i = 0; i < polyline.length - 1; i++) {
    const a = polyline[i];
    const b = polyline[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segLengths.push(len);
    total += len;
  }

  const pointAt = (t: number): Point => {
    let dist = t * total;
    for (let i = 0; i < segLengths.length; i++) {
      const len = segLengths[i];
      const a = polyline[i];
      const b = polyline[i + 1];
      if (dist <= len) {
        const k = len === 0 ? 0 : dist / len;
        return {
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k
        };
      }
      dist -= len;
    }
    return polyline[polyline.length - 1];
  };

  return {
    p1: pointAt(ratios[0]),
    p2: pointAt(ratios[1]),
    p3: pointAt(ratios[2])
  };
};

/**
 * Converte array de pontos em string de path SVG
 */
export const polylineToPath = (polyline: Point[]): string => {
  if (polyline.length === 0) return '';
  return `M ${polyline[0].x} ${polyline[0].y}` +
    polyline.slice(1).map((p) => ` L ${p.x} ${p.y}`).join('');
};

/** Recua extremidades da polyline para a seta ficar fora do nó. */
export function trimPolylineForMarkers(
  polyline: Point[],
  sourceOffset: number,
  targetOffset: number
): Point[] {
  if (polyline.length < 2) return polyline;

  const moveAlong = (
    endpoint: Point,
    toward: Point,
    offset: number,
    direction: 'toward' | 'away'
  ): Point => {
    if (offset <= 0) return endpoint;
    const dx = toward.x - endpoint.x;
    const dy = toward.y - endpoint.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) return endpoint;
    const sign = direction === 'toward' ? 1 : -1;
    const move = Math.min(offset, len * 0.95);
    return {
      x: endpoint.x + sign * (dx / len) * move,
      y: endpoint.y + sign * (dy / len) * move,
    };
  };

  const result = polyline.map((p) => ({ ...p }));
  const lastIdx = result.length - 1;
  result[0] = moveAlong(result[0], result[1], sourceOffset, 'toward');
  result[lastIdx] = moveAlong(result[lastIdx], result[lastIdx - 1], targetOffset, 'away');
  return result;
}

export const DEFAULT_MARKER_OFFSET = 20;
export const MARKER_BORDER_GAP = 4;

/** Encaixa extremidade do path na borda externa do nó (ponta da seta fica fora). */
export function snapEndpointToNodeBorder(
  polyline: Point[],
  node: Node | null | undefined,
  handleId: HandleId,
  which: 'start' | 'end'
): Point[] {
  if (!node || polyline.length < 2) return polyline;

  const bounds = getNodeBorderBounds(node);
  if (!bounds) return polyline;

  const gap = MARKER_BORDER_GAP;
  const result = polyline.map((p) => ({ ...p }));
  const idx = which === 'end' ? result.length - 1 : 0;

  switch (handleId) {
    case 'left':
      result[idx].x = bounds.left - gap;
      break;
    case 'right':
      result[idx].x = bounds.right + gap;
      break;
    case 'top':
      result[idx].y = bounds.top - gap;
      break;
    case 'bottom':
      result[idx].y = bounds.bottom + gap;
      break;
  }

  return result;
}

/** @deprecated Use snapEndpointToNodeBorder */
export const snapEndpointToVisualBorder = snapEndpointToNodeBorder;

/** Recuo legado — preferir snapEndpointToNodeBorder. */
export function getMarkerTrimOffset(
  node: Node | null | undefined,
  _handleId: HandleId,
  markerSize: number = DEFAULT_MARKER_OFFSET
): number {
  if (node && isContainerNode(node)) return 0;
  return markerSize + MARKER_BORDER_GAP;
}

/**
 * Calcula a polyline baseado nos handles e posições dos nós
 */
export const calculatePolyline = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  sourceHandleId: HandleId,
  targetHandleId: HandleId,
  sourceNode?: Node | null,
  targetNode?: Node | null
): Point[] => {
  // Verificar tipos de handles
  const isSourceVertical = sourceHandleId === 'top' || sourceHandleId === 'bottom';
  const isTargetVertical = targetHandleId === 'top' || targetHandleId === 'bottom';
  const isVerticalSameHandle = isSourceVertical && isTargetVertical && sourceHandleId === targetHandleId;

  const midX = (sourceX + targetX) / 2;

  // Caso 1: Ambos handles verticais no mesmo lado (top-top ou bottom-bottom)
  if (isVerticalSameHandle) {
    // Calcular para evitar passar por trás dos nós
    const sourcePos = sourceNode?.positionAbsolute || sourceNode?.position;
    const targetPos = targetNode?.positionAbsolute || targetNode?.position;
    const sourceNodeHeight = getNodeVisualDimensions(sourceNode).height;
    const targetNodeHeight = getNodeVisualDimensions(targetNode).height;
    const sourceBottom = (sourcePos?.y || 0) + sourceNodeHeight;
    const targetBottom = (targetPos?.y || 0) + targetNodeHeight;
    const sourceTop = sourcePos?.y || 0;
    const targetTop = targetPos?.y || 0;

    let lineY: number;
    if (sourceHandleId === 'bottom') {
      // Conexão bottom: linha deve passar abaixo de ambos os nós
      const maxBottom = Math.max(sourceBottom, targetBottom);
      lineY = maxBottom + 60;
    } else {
      // Conexão top: linha deve passar acima de ambos os nós
      const minTop = Math.min(sourceTop, targetTop);
      lineY = minTop - 60;
    }

    return [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: lineY },
      { x: targetX, y: lineY },
      { x: targetX, y: targetY }
    ];
  }

  // Caso 2: Handles verticais opostos (top + bottom)
  if (isSourceVertical && isTargetVertical && sourceHandleId !== targetHandleId) {
    const sourceOffsetY = sourceHandleId === 'top' ? -60 : 60;
    const targetOffsetY = targetHandleId === 'top' ? -60 : 60;
    const sourceIntermediateY = sourceY + sourceOffsetY;
    const targetIntermediateY = targetY + targetOffsetY;

    return [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: sourceIntermediateY },
      { x: targetX, y: sourceIntermediateY },
      { x: targetX, y: targetIntermediateY },
      { x: targetX, y: targetY }
    ];
  }

  // Caso 3: Source vertical + Target lateral
  if (isSourceVertical && !isTargetVertical) {
    const verticalDistance = Math.abs(sourceY - targetY);
    const dynamicOffsetY = Math.max(10, Math.min(60, verticalDistance * 0.2));
    const offsetY = sourceHandleId === 'top' ? -dynamicOffsetY : dynamicOffsetY;
    const intermediateY = sourceY + offsetY;

    return [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: intermediateY },
      { x: sourceX, y: targetY },
      { x: targetX, y: targetY }
    ];
  }

  // Caso 4: Source lateral + Target vertical
  if (!isSourceVertical && isTargetVertical) {
    const verticalDistance = Math.abs(sourceY - targetY);
    const dynamicOffsetY = Math.max(10, Math.min(60, verticalDistance * 0.2));
    const offsetY = targetHandleId === 'top' ? -dynamicOffsetY : dynamicOffsetY;
    const intermediateY = targetY + offsetY;

    return [
      { x: sourceX, y: sourceY },
      { x: targetX, y: sourceY },
      { x: targetX, y: intermediateY },
      { x: targetX, y: targetY }
    ];
  }

  // Caso 5: Ambos laterais no mesmo lado (left-left ou right-right)
  if (sourceHandleId === targetHandleId && (sourceHandleId === 'left' || sourceHandleId === 'right')) {
    const offset = sourceHandleId === 'left' ? -60 : 60;

    let lineX: number;
    if (sourceHandleId === 'left') {
      const minX = Math.min(sourceX, targetX);
      lineX = minX + offset;
    } else {
      const maxX = Math.max(sourceX, targetX);
      lineX = maxX + offset;
    }

    return [
      { x: sourceX, y: sourceY },
      { x: lineX, y: sourceY },
      { x: lineX, y: targetY },
      { x: targetX, y: targetY }
    ];
  }

  // Caso 6: Conexões laterais opostas (left-right ou right-left)
  const isOppositeLateral =
    !isSourceVertical &&
    !isTargetVertical &&
    sourceHandleId !== targetHandleId;

  if (isOppositeLateral) {
    const yDiff = Math.abs(sourceY - targetY);
    const LATERAL_Y_ALIGN_THRESHOLD = 30;

    // Mesma linha (ou quase): horizontal contínua, sem degrau no meio
    if (yDiff <= LATERAL_Y_ALIGN_THRESHOLD) {
      return [
        { x: sourceX, y: sourceY },
        { x: targetX, y: sourceY },
      ];
    }

    return [
      { x: sourceX, y: sourceY },
      { x: midX, y: sourceY },
      { x: midX, y: targetY },
      { x: targetX, y: targetY },
    ];
  }

  // Fallback: combinações mistas restantes
  let leftPath: Point[] = [];
  if (isSourceVertical) {
    const offsetY = sourceHandleId === 'top' ? -60 : 60;
    leftPath = [
      { x: sourceX, y: sourceY },
      { x: sourceX, y: sourceY + offsetY },
      { x: midX, y: sourceY + offsetY }
    ];
  } else {
    leftPath = [
      { x: sourceX, y: sourceY },
      { x: midX, y: sourceY }
    ];
  }

  let rightPath: Point[] = [];
  if (isTargetVertical) {
    const offsetY = targetHandleId === 'top' ? -60 : 60;
    rightPath = [
      { x: midX, y: targetY + offsetY },
      { x: targetX, y: targetY + offsetY },
      { x: targetX, y: targetY }
    ];
  } else {
    rightPath = [
      { x: midX, y: targetY },
      { x: targetX, y: targetY }
    ];
  }

  const leftEnd = leftPath[leftPath.length - 1];
  const rightStart = rightPath[0];

  if (Math.abs(leftEnd.y - rightStart.y) > 1) {
    return [...leftPath, { x: midX, y: rightStart.y }, ...rightPath];
  }

  return [...leftPath, ...rightPath];
};

/**
 * Calcula o path completo da edge incluindo pontos de controle
 */
export const calculateEdgePath = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  sourceHandleId: HandleId,
  targetHandleId: HandleId,
  sourceNode?: Node | null,
  targetNode?: Node | null,
  markerOffset: number = DEFAULT_MARKER_OFFSET
): { edgePath: string; points: { p1: Point; p2: Point; p3: Point }; polyline: Point[] } => {
  const polyline = calculatePolyline(
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourceHandleId,
    targetHandleId,
    sourceNode,
    targetNode
  );

  const finalPolyline = snapEndpointToNodeBorder(
    polyline,
    targetNode,
    targetHandleId,
    'end'
  );
  const path = polylineToPath(finalPolyline);
  const points = buildPointsOnPolyline(finalPolyline, [0.25, 0.5, 0.75]);

  return { edgePath: path, points, polyline: finalPolyline };
};
