// PainelResumo/FlowCardActions.ts - Handlers de ações do FlowCard
import type { PublishedFlow } from "./FlowCardTypes";

export const createCloneHandler = (
  onClone: (flow: PublishedFlow) => void,
  setIsCloning: (value: boolean) => void
) => {
  return async (flow: PublishedFlow) => {
    setIsCloning(true);
    try {
      await onClone(flow);
      // Pequeno delay para feedback visual
      setTimeout(() => setIsCloning(false), 1000);
    } catch (error) {
      console.error('Erro ao clonar flow:', error);
      setIsCloning(false);
    }
  };
};