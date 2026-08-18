/**
 * =============================================
 * CÁLCULO DE PATH - LÓGICA DE ROTEAMENTO
 * =============================================
 * Funções para calcular o caminho da edge baseado
 * nos handles de origem e destino, evitando que
 * a linha passe por trás dos nós.
 * =============================================
 */

import { buildPointsOnPolyline, polylineToPath, isVerticalHandle, CONFIG } from './utils.js';

const { LINE_OFFSET, DEFAULT_NODE_HEIGHT } = CONFIG;

/**
 * Calcula a polyline e os pontos de controle para uma edge.
 * Esta é a função principal de roteamento que determina
 * como a linha deve ser desenhada entre dois nós.
 * 
 * @param {Object} params - Parâmetros da edge
 * @param {string} params.sourceHandleId - Handle de origem
 * @param {string} params.targetHandleId - Handle de destino
 * @param {number} params.sourceX - Coordenada X da origem
 * @param {number} params.sourceY - Coordenada Y da origem
 * @param {number} params.targetX - Coordenada X do destino
 * @param {number} params.targetY - Coordenada Y do destino
 * @param {Object} params.sourceNode - Nó de origem
 * @param {Object} params.targetNode - Nó de destino
 * @returns {{edgePath: string, points: Object, polyline: Array}}
 */
export function calculateEdgePath({
    sourceHandleId,
    targetHandleId,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourceNode,
    targetNode
}) {
    const isSourceVertical = isVerticalHandle(sourceHandleId);
    const isTargetVertical = isVerticalHandle(targetHandleId);
    const isBothVerticalSame = isSourceVertical && isTargetVertical && sourceHandleId === targetHandleId;
    const isBothVerticalOpposite = isSourceVertical && isTargetVertical && sourceHandleId !== targetHandleId;

    let polyline = [];

    // ========================================
    // CASO 1: Ambos handles verticais no mesmo lado (top-top ou bottom-bottom)
    // Cria uma linha em formato "U" que passa por cima ou por baixo
    // ========================================
    if (isBothVerticalSame) {
        polyline = buildVerticalSameSidePath({
            sourceHandleId, sourceX, sourceY, targetX, targetY, sourceNode, targetNode
        });
    }
    // ========================================
    // CASO 2: Handles verticais opostos (top + bottom)
    // Cria um caminho ortogonal conectando os handles
    // ========================================
    else if (isBothVerticalOpposite) {
        polyline = buildVerticalOppositePath({
            sourceHandleId, targetHandleId, sourceX, sourceY, targetX, targetY
        });
    }
    // ========================================
    // CASO 3: Conexões mistas ou laterais
    // ========================================
    else {
        polyline = buildMixedPath({
            sourceHandleId, targetHandleId, sourceX, sourceY, targetX, targetY,
            isSourceVertical, isTargetVertical
        });
    }

    const edgePath = polylineToPath(polyline);
    const points = buildPointsOnPolyline(polyline, [0.25, 0.5, 0.75]);

    return { edgePath, points, polyline };
}

/**
 * Constrói path para handles verticais no mesmo lado (top-top ou bottom-bottom)
 * A linha passa por cima ou por baixo de ambos os nós
 */
function buildVerticalSameSidePath({ sourceHandleId, sourceX, sourceY, targetX, targetY, sourceNode, targetNode }) {
    const sourcePos = sourceNode?.positionAbsolute || sourceNode?.position || { y: sourceY };
    const targetPos = targetNode?.positionAbsolute || targetNode?.position || { y: targetY };
    const sourceNodeHeight = sourceNode?.height || DEFAULT_NODE_HEIGHT;
    const targetNodeHeight = targetNode?.height || DEFAULT_NODE_HEIGHT;
    
    let lineY;
    
    if (sourceHandleId === 'bottom') {
        // Linha deve passar abaixo de ambos os nós
        const maxBottom = Math.max(sourcePos.y + sourceNodeHeight, targetPos.y + targetNodeHeight);
        lineY = maxBottom + LINE_OFFSET;
    } else {
        // Linha deve passar acima de ambos os nós
        const minTop = Math.min(sourcePos.y, targetPos.y);
        lineY = minTop - LINE_OFFSET;
    }
    
    return [
        { x: sourceX, y: sourceY },
        { x: sourceX, y: lineY },
        { x: targetX, y: lineY },
        { x: targetX, y: targetY }
    ];
}

/**
 * Constrói path para handles verticais opostos (top + bottom)
 */
function buildVerticalOppositePath({ sourceHandleId, targetHandleId, sourceX, sourceY, targetX, targetY }) {
    const sourceOffsetY = sourceHandleId === 'top' ? -LINE_OFFSET : LINE_OFFSET;
    const sourceIntermediateY = sourceY + sourceOffsetY;
    
    return [
        { x: sourceX, y: sourceY },
        { x: sourceX, y: sourceIntermediateY },
        { x: targetX, y: sourceIntermediateY },
        { x: targetX, y: targetY }
    ];
}

/**
 * Constrói path para conexões mistas (vertical + lateral) ou ambas laterais
 */
function buildMixedPath({ sourceHandleId, targetHandleId, sourceX, sourceY, targetX, targetY, isSourceVertical, isTargetVertical }) {
    const midX = (sourceX + targetX) / 2;

    // Caso: Source vertical + Target lateral
    if (isSourceVertical && !isTargetVertical) {
        const offsetY = sourceHandleId === 'top' ? -LINE_OFFSET : LINE_OFFSET;
        return [
            { x: sourceX, y: sourceY },
            { x: sourceX, y: sourceY + offsetY },
            { x: sourceX, y: targetY },
            { x: targetX, y: targetY }
        ];
    }
    
    // Caso: Source lateral + Target vertical
    if (!isSourceVertical && isTargetVertical) {
        const offsetY = targetHandleId === 'top' ? -LINE_OFFSET : LINE_OFFSET;
        return [
            { x: sourceX, y: sourceY },
            { x: targetX, y: sourceY },
            { x: targetX, y: targetY + offsetY },
            { x: targetX, y: targetY }
        ];
    }
    
    // Caso: Ambos laterais no mesmo lado (left-left ou right-right)
    if (sourceHandleId === targetHandleId && (sourceHandleId === 'left' || sourceHandleId === 'right')) {
        return buildLateralSameSidePath({ sourceHandleId, sourceX, sourceY, targetX, targetY });
    }
    
    // Caso: Laterais opostos (left-right ou right-left)
    return buildLateralOppositePath({ sourceX, sourceY, targetX, targetY, midX });
}

/**
 * Constrói path para handles laterais no mesmo lado (left-left ou right-right)
 */
function buildLateralSameSidePath({ sourceHandleId, sourceX, sourceY, targetX, targetY }) {
    const offset = sourceHandleId === 'left' ? -LINE_OFFSET : LINE_OFFSET;
    
    // Calcular X da linha vertical (esquerda ou direita dos nós)
    const lineX = sourceHandleId === 'left' 
        ? Math.min(sourceX, targetX) + offset
        : Math.max(sourceX, targetX) + offset;
    
    return [
        { x: sourceX, y: sourceY },
        { x: lineX, y: sourceY },
        { x: lineX, y: targetY },
        { x: targetX, y: targetY }
    ];
}

/**
 * Constrói path para handles laterais opostos (formato step/escada)
 */
function buildLateralOppositePath({ sourceX, sourceY, targetX, targetY, midX }) {
    const leftPath = [
        { x: sourceX, y: sourceY },
        { x: midX, y: sourceY }
    ];
    
    const rightPath = [
        { x: midX, y: targetY },
        { x: targetX, y: targetY }
    ];
    
    // Adiciona segmento vertical central se necessário
    if (Math.abs(sourceY - targetY) > 1) {
        return [...leftPath, { x: midX, y: targetY }, ...rightPath.slice(1)];
    }
    
    return [...leftPath, ...rightPath];
}
