// src/utils/edge/handleCalculation.ts
// Cálculo de handles bloqueados por posição relativa

import type { Node } from 'reactflow';
import { getNodeDimensions } from '../nodeDimensions';

export type HandleId = 'top' | 'right' | 'bottom' | 'left';

export interface HandlePosition {
  x: number;
  y: number;
}

export interface HandlePositions {
  top: HandlePosition;
  right: HandlePosition;
  bottom: HandlePosition;
  left: HandlePosition;
}

/**
 * Calcula quais handles estão bloqueados baseado na posição relativa dos nós
 * @param node O nó cujos handles serão avaliados
 * @param otherNode O outro nó da conexão
 * @param isSourceNode Se o nó é o source (true) ou target (false)
 * @returns Array de IDs de handles bloqueados
 */
export const calculateBlockedHandles = (
  node: Node | null | undefined,
  otherNode: Node | null | undefined,
  _isSourceNode: boolean
): HandleId[] => {
  if (!node || !otherNode) return [];

  const nodeX = node.position.x;
  const nodeY = node.position.y;
  const { width: nodeWidth, height: nodeHeight } = getNodeDimensions(node);
  const nodeCenterX = nodeX + nodeWidth / 2;
  // nodeCenterY não é necessário para as regras de bloqueio atuais

  const otherX = otherNode.position.x;
  const otherY = otherNode.position.y;
  const { width: otherWidth, height: otherHeight } = getNodeDimensions(otherNode);
  const otherCenterX = otherX + otherWidth / 2;
  const otherCenterY = otherY + otherHeight / 2;

  const blocked: HandleId[] = [];

  // Determinar relação posicional
  const isOtherOnRight = otherCenterX > nodeCenterX + nodeWidth;
  const isOtherOnLeft = otherCenterX < nodeX;
  const isOtherAbove = otherCenterY < nodeY;
  const isOtherBelow = otherCenterY > nodeY + nodeHeight;
  const isFrontFacing = !isOtherAbove && !isOtherBelow; // Mesma altura aproximada

  // Regra 1: Se nós estão de frente (mesma altura), só permite conexão lateral direta
  if (isFrontFacing) {
    blocked.push('top', 'bottom');

    // Bloquear lateral que não aponta para o outro nó
    if (isOtherOnRight) {
      blocked.push('left');
    } else if (isOtherOnLeft) {
      blocked.push('right');
    }
  }
  // Regra 2: Outro nó está acima
  else if (isOtherAbove) {
    // Permite: lateral que faz face + top
    // Bloqueia: bottom + lateral oposta
    blocked.push('bottom');

    if (isOtherOnRight) {
      blocked.push('left');
    } else if (isOtherOnLeft) {
      blocked.push('right');
    } else {
      // Nós alinhados verticalmente: bloqueia ambos laterais
      blocked.push('left', 'right');
    }
  }
  // Regra 3: Outro nó está abaixo (vice-versa da regra 2)
  else if (isOtherBelow) {
    // Permite: lateral que faz face + bottom
    // Bloqueia: top + lateral oposta
    blocked.push('top');

    if (isOtherOnRight) {
      blocked.push('left');
    } else if (isOtherOnLeft) {
      blocked.push('right');
    } else {
      // Nós alinhados verticalmente: bloqueia ambos laterais
      blocked.push('left', 'right');
    }
  }

  return blocked;
};

/**
 * Calcula as posições de todos os 4 handles de um nó
 */
export const calculateHandlePositions = (node: Node | null | undefined): HandlePositions | null => {
  if (!node) return null;

  const nodePos = node.positionAbsolute || node.position;
  const { width, height } = getNodeDimensions(node);
  const centerX = nodePos.x + width / 2;
  const centerY = nodePos.y + height / 2;

  return {
    top: { x: centerX, y: nodePos.y },
    right: { x: nodePos.x + width, y: centerY },
    bottom: { x: centerX, y: nodePos.y + height },
    left: { x: nodePos.x, y: centerY }
  };
};

/**
 * Encontra o handle mais próximo do cursor, excluindo handles bloqueados
 */
export const findClosestHandle = (
  cursorX: number,
  cursorY: number,
  handlePositions: HandlePositions,
  blockedHandles: HandleId[]
): HandleId => {
  let closestHandle: HandleId = 'right';
  let minDistance = Infinity;

  const handles: [HandleId, HandlePosition][] = [
    ['top', handlePositions.top],
    ['right', handlePositions.right],
    ['bottom', handlePositions.bottom],
    ['left', handlePositions.left]
  ];

  for (const [handleId, handlePos] of handles) {
    // Pular handles bloqueados
    if (blockedHandles.includes(handleId)) continue;

    const dist = Math.sqrt(
      Math.pow(cursorX - handlePos.x, 2) +
      Math.pow(cursorY - handlePos.y, 2)
    );

    if (dist < minDistance) {
      minDistance = dist;
      closestHandle = handleId;
    }
  }

  return closestHandle;
};

/**
 * Determina o connectionSide baseado nos handles
 */
export const getConnectionSide = (
  sourceHandle: HandleId,
  targetHandle: HandleId
): 'top' | 'bottom' | 'side' => {
  if (sourceHandle === targetHandle) {
    if (sourceHandle === 'top') return 'top';
    if (sourceHandle === 'bottom') return 'bottom';
  }
  return 'side';
};

/**
 * Calcula handles baseado na direção do arraste do ponto central
 */
export const calculateHandlesFromDrag = (
  dx: number,
  dy: number,
  threshold: number = 40
): { sourceHandle: HandleId; targetHandle: HandleId; connectionSide: 'top' | 'bottom' | 'side' } => {
  const magnitude = Math.sqrt(dx * dx + dy * dy);

  if (magnitude > threshold) {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absY > absX) {
      // Movimento vertical predominante
      if (dy < 0) {
        // Puxou para cima: top+top
        return { sourceHandle: 'top', targetHandle: 'top', connectionSide: 'top' };
      } else {
        // Puxou para baixo: bottom+bottom
        return { sourceHandle: 'bottom', targetHandle: 'bottom', connectionSide: 'bottom' };
      }
    } else {
      // Movimento horizontal predominante
      if (dx < 0) {
        // Puxou para esquerda: left+left
        return { sourceHandle: 'left', targetHandle: 'left', connectionSide: 'side' };
      } else {
        // Puxou para direita: right+right
        return { sourceHandle: 'right', targetHandle: 'right', connectionSide: 'side' };
      }
    }
  }

  // Padrão: lateral
  return { sourceHandle: 'right', targetHandle: 'left', connectionSide: 'side' };
};

/**
 * Calcula blocked handles para visualização durante arraste do ponto central
 */
export const calculateP2BlockedHandles = (
  dx: number,
  dy: number,
  threshold: number = 40
): { source: HandleId[]; target: HandleId[] } => {
  const magnitude = Math.sqrt(dx * dx + dy * dy);

  if (magnitude > threshold) {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absY > absX) {
      // Movimento vertical
      if (dy < 0) {
        // Puxou para cima
        return {
          source: ['right', 'bottom', 'left'],
          target: ['right', 'bottom', 'left']
        };
      } else {
        // Puxou para baixo
        return {
          source: ['top', 'right', 'left'],
          target: ['top', 'right', 'left']
        };
      }
    } else {
      // Movimento horizontal
      if (dx < 0) {
        // Puxou para esquerda
        return {
          source: ['top', 'right', 'bottom'],
          target: ['top', 'right', 'bottom']
        };
      } else {
        // Puxou para direita
        return {
          source: ['top', 'bottom', 'left'],
          target: ['top', 'bottom', 'left']
        };
      }
    }
  }

  // Padrão: lateral right-left
  return {
    source: ['top', 'bottom', 'left'],
    target: ['top', 'bottom', 'right']
  };
};
