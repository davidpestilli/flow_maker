// ai-assistant/utils/horizontalBifurcation/types/horizontalValidationTypes.ts

/**
 * Interface que define a estrutura do resultado de correção de bifurcações horizontais
 * Foca em offsets verticais (Y) para separar visualmente as conexões
 */
interface HorizontalBifurcationFix {
  nodePositionUpdates: Array<{
    nodeId: string;
    newPosition: { x: number; y: number };
    reason: string;
  }>;
  edgeStyleUpdates: Array<{
    edgeId: string;
    newStyle: any;
    reason: string;
  }>;
  warnings: string[];
  logs: string[];
}

export type { HorizontalBifurcationFix };