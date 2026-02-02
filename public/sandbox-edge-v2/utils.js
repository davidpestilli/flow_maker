/**
 * =============================================
 * UTILITÁRIOS - FUNÇÕES AUXILIARES
 * =============================================
 * Funções utilitárias para cálculos geométricos,
 * manipulação de posições e construção de caminhos
 * =============================================
 */

/**
 * Constrói pontos de controle ao longo de uma polyline.
 * Usado para posicionar os 3 pontos de controle da edge (p1, p2, p3)
 * nas posições 25%, 50% e 75% do caminho.
 * 
 * @param {Array<{x: number, y: number}>} polyline - Array de pontos formando a linha
 * @param {Array<number>} ratios - Posições relativas (ex: [0.25, 0.5, 0.75])
 * @returns {{p1: Point, p2: Point, p3: Point}} Pontos calculados
 */
export function buildPointsOnPolyline(polyline, ratios) {
    // Calcula o comprimento de cada segmento
    const segLengths = [];
    let total = 0;
    
    for (let i = 0; i < polyline.length - 1; i++) {
        const a = polyline[i];
        const b = polyline[i + 1];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        segLengths.push(len);
        total += len;
    }

    /**
     * Encontra o ponto em uma posição relativa (0-1) ao longo da polyline
     */
    const pointAt = (t) => {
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
}

/**
 * Converte uma polyline em um path SVG (string M/L)
 * 
 * @param {Array<{x: number, y: number}>} polyline - Array de pontos
 * @returns {string} Path SVG no formato "M x y L x y L x y..."
 */
export function polylineToPath(polyline) {
    if (!polyline || polyline.length === 0) return '';
    
    return `M ${polyline[0].x} ${polyline[0].y}` +
        polyline.slice(1).map((p) => ` L ${p.x} ${p.y}`).join('');
}

/**
 * Verifica se um handle é vertical (top ou bottom)
 * 
 * @param {string} handleId - ID do handle ('top', 'right', 'bottom', 'left')
 * @returns {boolean} True se for vertical
 */
export function isVerticalHandle(handleId) {
    return handleId === 'top' || handleId === 'bottom';
}

/**
 * Calcula a posição do centro de um nó
 * 
 * @param {Object} node - Nó do ReactFlow
 * @returns {{x: number, y: number}} Coordenadas do centro
 */
export function getNodeCenter(node) {
    if (!node) return { x: 0, y: 0 };
    
    const pos = node.positionAbsolute || node.position;
    const width = node.width || 150;
    const height = node.height || 150;
    
    return {
        x: pos.x + width / 2,
        y: pos.y + height / 2
    };
}

/**
 * Calcula as posições de todos os 4 handles de um nó
 * 
 * @param {Object} node - Nó do ReactFlow
 * @returns {Object} Objeto com posições {top, right, bottom, left}
 */
export function getNodeHandlePositions(node) {
    if (!node) return {};
    
    const pos = node.positionAbsolute || node.position;
    const width = node.width || 150;
    const height = node.height || 150;
    const centerX = pos.x + width / 2;
    const centerY = pos.y + height / 2;
    
    return {
        top: { x: centerX, y: pos.y },
        right: { x: pos.x + width, y: centerY },
        bottom: { x: centerX, y: pos.y + height },
        left: { x: pos.x, y: centerY }
    };
}

/**
 * Calcula a distância euclidiana entre dois pontos
 * 
 * @param {number} x1 
 * @param {number} y1 
 * @param {number} x2 
 * @param {number} y2 
 * @returns {number} Distância
 */
export function distance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

/**
 * Constantes de configuração
 */
export const CONFIG = {
    // Distância mínima para detectar arrastar
    DRAG_THRESHOLD: 50,
    
    // Offset padrão para linhas verticais/horizontais
    LINE_OFFSET: 60,
    
    // Tamanho padrão de nós
    DEFAULT_NODE_WIDTH: 150,
    DEFAULT_NODE_HEIGHT: 150,
    
    // Cores
    COLORS: {
        PRIMARY: '#4ecdc4',
        DRAG_ACTIVE: '#ff4757',
        SUCCESS: '#10b981',
        BLOCKED: '#ef4444',
        SOURCE: '#9b59b6',
        TARGET: '#2ecc71',
        CONTROL_POINT: '#3498db',
        PREVIEW: '#6b7280'
    }
};
