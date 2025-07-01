// ai-assistant/utils/verticalBifurcation/types/validationTypes.ts

/**
 * Interface que define a estrutura do resultado de correção de bifurcações verticais
 */
interface VerticalBifurcationFix {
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

export type { VerticalBifurcationFix };