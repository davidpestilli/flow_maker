/**
 * =============================================
 * CÁLCULO DE HANDLES BLOQUEADOS
 * =============================================
 * Lógica para determinar quais handles não devem
 * ser usados baseado na posição relativa dos nós.
 * Isso evita conexões "estranhas" que passam por
 * trás dos nós.
 * =============================================
 */

/**
 * Calcula quais handles de um nó devem ser bloqueados
 * baseado na posição do outro nó.
 * 
 * Regras:
 * 1. Se os nós estão na mesma linha horizontal: só permite handles laterais diretos
 * 2. Se o outro nó está acima: bloqueia bottom + lateral oposta
 * 3. Se o outro nó está abaixo: bloqueia top + lateral oposta
 * 
 * @param {Object} node - Nó para calcular handles bloqueados
 * @param {Object} otherNode - Outro nó da conexão
 * @returns {string[]} Array de IDs de handles bloqueados
 */
export function calculateBlockedHandles(node, otherNode) {
    if (!node || !otherNode) return [];
    
    const nodeWidth = node.width || 150;
    const nodeHeight = node.height || 150;
    const nodeCenterX = node.position.x + nodeWidth / 2;
    const nodeCenterY = node.position.y + nodeHeight / 2;
    
    const otherWidth = otherNode.width || 150;
    const otherHeight = otherNode.height || 150;
    const otherCenterX = otherNode.position.x + otherWidth / 2;
    const otherCenterY = otherNode.position.y + otherHeight / 2;
    
    const blocked = [];
    
    // Determinar relação posicional
    const isOtherOnRight = otherCenterX > nodeCenterX + nodeWidth;
    const isOtherOnLeft = otherCenterX < node.position.x;
    const isOtherAbove = otherCenterY < node.position.y;
    const isOtherBelow = otherCenterY > node.position.y + nodeHeight;
    const isFrontFacing = !isOtherAbove && !isOtherBelow;
    
    // Regra 1: Nós na mesma linha - só permite conexão lateral direta
    if (isFrontFacing) {
        blocked.push('top', 'bottom');
        if (isOtherOnRight) {
            blocked.push('left');
        } else if (isOtherOnLeft) {
            blocked.push('right');
        }
    }
    // Regra 2: Outro nó acima - bloqueia bottom + lateral oposta
    else if (isOtherAbove) {
        blocked.push('bottom');
        if (isOtherOnRight) {
            blocked.push('left');
        } else if (isOtherOnLeft) {
            blocked.push('right');
        } else {
            // Nós alinhados verticalmente
            blocked.push('left', 'right');
        }
    }
    // Regra 3: Outro nó abaixo - bloqueia top + lateral oposta
    else if (isOtherBelow) {
        blocked.push('top');
        if (isOtherOnRight) {
            blocked.push('left');
        } else if (isOtherOnLeft) {
            blocked.push('right');
        } else {
            // Nós alinhados verticalmente
            blocked.push('left', 'right');
        }
    }
    
    return blocked;
}

/**
 * Encontra o handle mais próximo do cursor que não está bloqueado
 * 
 * @param {Object} node - Nó cujos handles estão sendo avaliados
 * @param {Object} otherNode - Outro nó da conexão
 * @param {{x: number, y: number}} cursorPos - Posição do cursor em coordenadas do flow
 * @returns {string} ID do handle mais próximo válido
 */
export function findClosestValidHandle(node, otherNode, cursorPos) {
    if (!node) return 'right';
    
    const nodeWidth = node.width || 150;
    const nodeHeight = node.height || 150;
    const nodeX = node.position.x;
    const nodeY = node.position.y;
    
    // Posições dos 4 handles
    const handles = {
        top: { x: nodeX + nodeWidth / 2, y: nodeY },
        right: { x: nodeX + nodeWidth, y: nodeY + nodeHeight / 2 },
        bottom: { x: nodeX + nodeWidth / 2, y: nodeY + nodeHeight },
        left: { x: nodeX, y: nodeY + nodeHeight / 2 }
    };
    
    // Calcular handles bloqueados
    const blocked = calculateBlockedHandles(node, otherNode);
    
    // Encontrar o mais próximo não bloqueado
    let closestHandle = 'right';
    let minDistance = Infinity;
    
    for (const [handleId, handlePos] of Object.entries(handles)) {
        if (blocked.includes(handleId)) continue;
        
        const dist = Math.sqrt(
            Math.pow(cursorPos.x - handlePos.x, 2) +
            Math.pow(cursorPos.y - handlePos.y, 2)
        );
        
        if (dist < minDistance) {
            minDistance = dist;
            closestHandle = handleId;
        }
    }
    
    return closestHandle;
}

/**
 * Determina os handles a serem usados com base na direção do arraste
 * Usado quando se arrasta o ponto central (p2) da edge
 * 
 * @param {number} dx - Deslocamento X do arraste
 * @param {number} dy - Deslocamento Y do arraste
 * @param {number} threshold - Distância mínima para detectar direção
 * @returns {{sourceHandle: string, targetHandle: string, connectionSide: string, blockedSource: string[], blockedTarget: string[]}}
 */
export function getHandlesFromDragDirection(dx, dy, threshold = 40) {
    const magnitude = Math.sqrt(dx * dx + dy * dy);
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    
    // Arraste insuficiente - usa padrão lateral
    if (magnitude <= threshold) {
        return {
            sourceHandle: 'right',
            targetHandle: 'left',
            connectionSide: 'side',
            blockedSource: ['top', 'bottom', 'left'],
            blockedTarget: ['top', 'bottom', 'right']
        };
    }
    
    // Movimento vertical predominante
    if (absY > absX) {
        const handle = dy < 0 ? 'top' : 'bottom';
        const others = handle === 'top' 
            ? ['right', 'bottom', 'left'] 
            : ['top', 'right', 'left'];
        
        return {
            sourceHandle: handle,
            targetHandle: handle,
            connectionSide: handle,
            blockedSource: others,
            blockedTarget: others
        };
    }
    
    // Movimento horizontal predominante
    const handle = dx < 0 ? 'left' : 'right';
    const others = handle === 'left' 
        ? ['top', 'right', 'bottom'] 
        : ['top', 'bottom', 'left'];
    
    return {
        sourceHandle: handle,
        targetHandle: handle,
        connectionSide: 'side',
        blockedSource: others,
        blockedTarget: others
    };
}
