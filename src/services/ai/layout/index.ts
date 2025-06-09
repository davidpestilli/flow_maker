// services/ai/layout/index.ts - Exportações dos Componentes de Layout

/**
 * Componentes especializados de layout
 * Organizados em módulos menores e focados
 * Inclui configurações otimizadas baseadas em diretrizes de melhores práticas
 */

export { LayoutStrategy } from './layoutStrategy';
export { PositionOptimizer } from './positionOptimizer';
export { LayoutValidator } from './layoutValidator';
export { LayoutMetrics } from './layoutMetrics';

// Configurações otimizadas baseadas no documento de diretrizes
export { 
  OPTIMIZED_LAYOUT_CONFIG, 
  getNodeTypeConfig, 
  calculateOptimalPositions, 
  validateOptimalPositioning 
} from './optimizedConfig';

// Re-exportar tipos específicos de layout
export type {
  // Tipos específicos das configurações otimizadas
} from '../types';