// services/ai/layout/optimizedConfig.ts - Configurações Otimizadas baseadas nas Diretrizes

/**
 * Configurações otimizadas de layout baseadas nas melhores práticas
 * Seguindo as diretrizes de layout_optimization_prompt.md
 */

export const OPTIMIZED_LAYOUT_CONFIG = {
  // Espaçamento ideal entre nós
  SPACING: {
    MINIMUM_DISTANCE: 200,      // Distância mínima absoluta (px)
    RECOMMENDED_DISTANCE: 250,  // Distância recomendada (px)
    OPTIMAL_DISTANCE: 300,      // Distância ótima para legibilidade (px)
    
    // Espaçamento vertical por nível
    VERTICAL_LEVEL_SPACING: 250,  // Separação entre níveis hierárquicos
    VERTICAL_DECISION_SPACING: 300, // Espaço extra para nós de decisão
    
    // Espaçamento horizontal
    HORIZONTAL_NODE_SPACING: 200,   // Distância mínima horizontal entre nós
    HORIZONTAL_DISTRIBUTION: 250,   // Espaçamento para distribuição equilibrada
  },

  // Posicionamento base e referência
  POSITIONING: {
    CENTER_X: 400,              // Centro de referência do canvas
    CENTER_Y_ALTERNATIVE: 500,  // Centro alternativo
    BASE_Y: 100,                // Posição Y inicial (topo)
    
    // Coordenadas padrão por nível
    LEVEL_COORDINATES: {
      0: { y: 100 },   // Nível 1 (início)
      1: { y: 350 },   // Nível 2 (primeiro processo)
      2: { y: 600 },   // Nível 3 (decisões/processos)
      3: { y: 850 },   // Nível 4 (processos finais)
      4: { y: 1100 },  // Nível 5 (fim)
    },
    
    // Distribuição horizontal para múltiplos nós
    MULTI_NODE_X_POSITIONS: [200, 400, 600], // Posições X para 3 nós
    MULTI_NODE_X_WIDE: [150, 300, 450, 600, 750], // Para 5 nós
  },

  // Posicionamento horizontal específico
  HORIZONTAL_POSITIONING: {
    BASE_X: 100,                // Posição X inicial (esquerda)
    CENTER_Y: 400,              // Centro vertical para layouts horizontais
    
    // Coordenadas progressivas X para layouts horizontais
    LEVEL_X_COORDINATES: {
      0: { x: 100 },   // Nível 1 (início - esquerda)
      1: { x: 350 },   // Nível 2 (primeiro processo)
      2: { x: 600 },   // Nível 3 (decisões/processos)
      3: { x: 850 },   // Nível 4 (processos finais)
      4: { x: 1100 },  // Nível 5 (fim - direita)
    },
    
    // Distribuição vertical para múltiplos nós horizontais
    MULTI_NODE_Y_POSITIONS: [300, 400, 500], // Posições Y para 3 nós
    MULTI_NODE_Y_WIDE: [250, 350, 400, 450, 550], // Para 5 nós
    
    // Espaçamento horizontal específico
    HORIZONTAL_LEVEL_SPACING: 250,  // Separação entre níveis horizontais
    HORIZONTAL_DECISION_SPACING: 300, // Espaço extra para decisões horizontais
  },

  // Configurações por tipo de nó
  NODE_TYPE_CONFIG: {
    start: {
      preferredPosition: { x: 400, y: 100 },
      spacing: 0.9,
      priority: 0,
      verticalSpacing: 250,
    },
    process: {
      preferredPosition: { x: 400, y: 350 },
      spacing: 1.0,
      priority: 1,
      verticalSpacing: 250,
    },
    decision: {
      preferredPosition: { x: 400, y: 600 },
      spacing: 1.2,
      priority: 2,
      verticalSpacing: 300,  // Espaço extra para ramificações
    },
    data: {
      preferredPosition: { x: 400, y: 500 },
      spacing: 1.0,
      priority: 3,
      verticalSpacing: 250,
    },
    end: {
      preferredPosition: { x: 400, y: 850 },
      spacing: 0.9,
      priority: 4,
      verticalSpacing: 250,
    },
  },

  // Regras de conexão otimizadas
  CONNECTION_RULES: {
    PREFER_STRAIGHT_LINES: true,
    PREFER_L_CONNECTIONS: true,
    AVOID_MULTIPLE_CURVES: true,
    MAX_CURVES_PER_CONNECTION: 1,
    
    // Padrões de conexão preferidos
    PREFERRED_PATTERNS: {
      DIRECT: 'straight',        // Conexão direta
      L_SHAPE: 'l_single_curve', // L com uma curva apenas
      AVOID: 'multiple_curves',  // Evitar múltiplas curvas
    },
  },

  // Validação de qualidade
  QUALITY_THRESHOLDS: {
    MINIMUM_SPACING: 200,
    OVERLAP_CRITICAL: 150,
    OVERLAP_WARNING: 200,
    ALIGNMENT_TOLERANCE: 15,
    MAX_CANVAS_WIDTH: 1200,
    MAX_CANVAS_HEIGHT: 1400,
  },

  // Templates de posicionamento
  POSITION_TEMPLATES: {
    // Template para fluxo linear simples (3-5 nós)
    LINEAR_SIMPLE: [
      { x: 400, y: 100 },   // Início
      { x: 400, y: 350 },   // Processo 1
      { x: 400, y: 600 },   // Processo 2
      { x: 400, y: 850 },   // Processo 3
      { x: 400, y: 1100 },  // Fim
    ],
    
    // Template para fluxo com decisão (ramificação)
    BRANCHED_DECISION: [
      { x: 400, y: 100 },   // Início
      { x: 400, y: 350 },   // Processo inicial
      { x: 400, y: 600 },   // Decisão (centro)
      { x: 200, y: 850 },   // Ramo esquerdo
      { x: 600, y: 850 },   // Ramo direito
      { x: 400, y: 1100 },  // Convergência/Fim
    ],
    
    // Template para fluxo complexo (múltiplas decisões)
    COMPLEX_MULTI: [
      { x: 400, y: 100 },   // Início
      { x: 400, y: 350 },   // Processo inicial
      { x: 200, y: 600 },   // Decisão 1
      { x: 600, y: 600 },   // Decisão 2
      { x: 100, y: 850 },   // Resultado 1
      { x: 300, y: 850 },   // Resultado 2
      { x: 500, y: 850 },   // Resultado 3
      { x: 700, y: 850 },   // Resultado 4
      { x: 400, y: 1100 },  // Convergência
    ],

    // === TEMPLATES HORIZONTAIS ===
    
    // Template para fluxo linear horizontal simples (3-5 nós)
    HORIZONTAL_LINEAR_SIMPLE: [
      { x: 100, y: 400 },   // Início (esquerda)
      { x: 350, y: 400 },   // Processo 1
      { x: 600, y: 400 },   // Processo 2
      { x: 850, y: 400 },   // Processo 3
      { x: 1100, y: 400 },  // Fim (direita)
    ],
    
    // Template para fluxo horizontal com decisão (ramificação)
    HORIZONTAL_BRANCHED_DECISION: [
      { x: 100, y: 400 },   // Início (esquerda)
      { x: 350, y: 400 },   // Processo inicial
      { x: 600, y: 400 },   // Decisão (centro)
      { x: 850, y: 300 },   // Ramo superior
      { x: 850, y: 500 },   // Ramo inferior
      { x: 1100, y: 400 },  // Convergência/Fim (direita)
    ],
    
    // Template para fluxo horizontal complexo (múltiplas decisões)
    HORIZONTAL_COMPLEX_MULTI: [
      { x: 100, y: 400 },   // Início
      { x: 350, y: 400 },   // Processo inicial
      { x: 600, y: 300 },   // Decisão 1 (superior)
      { x: 600, y: 500 },   // Decisão 2 (inferior)
      { x: 850, y: 250 },   // Resultado 1
      { x: 850, y: 350 },   // Resultado 2
      { x: 850, y: 450 },   // Resultado 3
      { x: 850, y: 550 },   // Resultado 4
      { x: 1100, y: 400 },  // Convergência
    ],
  },
} as const;

/**
 * Função utilitária para obter configuração por tipo de nó
 */
export function getNodeTypeConfig(nodeType: 'start' | 'process' | 'decision' | 'end' | 'data') {
  return OPTIMIZED_LAYOUT_CONFIG.NODE_TYPE_CONFIG[nodeType];
}

/**
 * Função para calcular posições otimizadas para um conjunto de nós
 */
export function calculateOptimalPositions(nodeCount: number, hasDecisions: boolean = false): Array<{x: number, y: number}> {
  const { POSITION_TEMPLATES, POSITIONING } = OPTIMIZED_LAYOUT_CONFIG;
  
  if (nodeCount <= 5 && !hasDecisions) {
    return POSITION_TEMPLATES.LINEAR_SIMPLE.slice(0, nodeCount);
  }
  
  if (hasDecisions && nodeCount <= 6) {
    return POSITION_TEMPLATES.BRANCHED_DECISION.slice(0, nodeCount);
  }
  
  // Para casos complexos, gerar posições dinamicamente
  const positions = [];
  const levels = Math.ceil(nodeCount / 3); // Máximo 3 nós por nível
  
  for (let level = 0; level < levels; level++) {
    const nodesInLevel = Math.min(3, nodeCount - (level * 3));
    const yPos = POSITIONING.BASE_Y + (level * OPTIMIZED_LAYOUT_CONFIG.SPACING.VERTICAL_LEVEL_SPACING);
    
    if (nodesInLevel === 1) {
      positions.push({ x: POSITIONING.CENTER_X, y: yPos });
    } else {
      const xPositions = POSITIONING.MULTI_NODE_X_POSITIONS.slice(0, nodesInLevel);
      xPositions.forEach(x => positions.push({ x, y: yPos }));
    }
  }
  
  return positions.slice(0, nodeCount);
}

/**
 * Função para obter template horizontal baseado no tipo e quantidade de nós
 */
export function getHorizontalTemplate(nodeCount: number, hasDecisions: boolean = false): Array<{x: number, y: number}> {
  const { POSITION_TEMPLATES, HORIZONTAL_POSITIONING } = OPTIMIZED_LAYOUT_CONFIG;
  
  if (nodeCount <= 5 && !hasDecisions) {
    return POSITION_TEMPLATES.HORIZONTAL_LINEAR_SIMPLE.slice(0, nodeCount);
  }
  
  if (hasDecisions && nodeCount <= 6) {
    return POSITION_TEMPLATES.HORIZONTAL_BRANCHED_DECISION.slice(0, nodeCount);
  }
  
  if (hasDecisions && nodeCount <= 9) {
    return POSITION_TEMPLATES.HORIZONTAL_COMPLEX_MULTI.slice(0, nodeCount);
  }
  
  // Para casos complexos, gerar posições horizontais dinamicamente
  const positions = [];
  const levels = Math.ceil(nodeCount / 3); // Máximo 3 nós por coluna
  
  for (let level = 0; level < levels; level++) {
    const nodesInLevel = Math.min(3, nodeCount - (level * 3));
    const xPos = HORIZONTAL_POSITIONING.BASE_X + (level * HORIZONTAL_POSITIONING.HORIZONTAL_LEVEL_SPACING);
    
    if (nodesInLevel === 1) {
      positions.push({ x: xPos, y: HORIZONTAL_POSITIONING.CENTER_Y });
    } else {
      const yPositions = HORIZONTAL_POSITIONING.MULTI_NODE_Y_POSITIONS.slice(0, nodesInLevel);
      yPositions.forEach(y => positions.push({ x: xPos, y }));
    }
  }
  
  return positions.slice(0, nodeCount);
}

/**
 * Validador de posições otimizadas
 */
export function validateOptimalPositioning(nodes: Array<{x: number, y: number}>): {
  isOptimal: boolean;
  issues: string[];
  score: number;
} {
  const issues: string[] = [];
  let score = 100;
  
  const { MINIMUM_DISTANCE, RECOMMENDED_DISTANCE } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
  
  // Verificar espaçamento entre nós
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const distance = Math.sqrt(
        Math.pow(nodes[i].x - nodes[j].x, 2) + 
        Math.pow(nodes[i].y - nodes[j].y, 2)
      );
      
      if (distance < MINIMUM_DISTANCE) {
        issues.push(`Nós ${i} e ${j} estão muito próximos (${Math.round(distance)}px < ${MINIMUM_DISTANCE}px)`);
        score -= 20;
      } else if (distance < RECOMMENDED_DISTANCE) {
        issues.push(`Espaçamento abaixo do recomendado entre nós ${i} e ${j} (${Math.round(distance)}px)`);
        score -= 10;
      }
    }
  }
  
  // Verificar centralização
  const avgX = nodes.reduce((sum, node) => sum + node.x, 0) / nodes.length;
  if (Math.abs(avgX - OPTIMIZED_LAYOUT_CONFIG.POSITIONING.CENTER_X) > 100) {
    issues.push(`Fluxo não está bem centralizado (centro em ${Math.round(avgX)}px)`);
    score -= 15;
  }
  
  return {
    isOptimal: issues.length === 0 && score >= 85,
    issues,
    score: Math.max(0, score)
  };
}