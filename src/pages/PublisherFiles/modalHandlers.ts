// PainelResumo/modalHandlers.ts - Handlers de Modais
import { useCallback } from 'react';
import type { PublishedFlow } from '../Publisher';

export interface ModalHandlersProps {
  setShareModalFlow: (flow: PublishedFlow | null) => void;
  setViewingFlow: (flow: PublishedFlow | null) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
}

export interface ModalHandlersHook {
  handleShareFlow: (flow: PublishedFlow) => void;
  handleCloseShareModal: () => void;
  handleCloseViewerModal: () => void;
  handleToggleFlowPublic: (flowId: string, isPublic: boolean) => void;
}

export const useModalHandlers = ({
  setShareModalFlow,
  setViewingFlow,
  onUpdateFlowPublicStatus
}: ModalHandlersProps): ModalHandlersHook => {

  const handleShareFlow = useCallback((flow: PublishedFlow) => {
    try {
      if (!flow || !flow.id || !flow.title) {
        alert('Erro: Dados do fluxograma inválidos');
        return;
      }

      const safeFlow = {
        ...flow,
        isPublic: Boolean(flow.isPublic)
      };

      setShareModalFlow(safeFlow);
    } catch (error) {
      alert('Erro ao abrir modal de compartilhamento');
    }
  }, [setShareModalFlow]);

  const handleCloseShareModal = useCallback(() => {
    setShareModalFlow(null);
  }, [setShareModalFlow]);

  const handleCloseViewerModal = useCallback(() => {
    setViewingFlow(null);
  }, [setViewingFlow]);

  const handleToggleFlowPublic = useCallback((flowId: string, isPublic: boolean) => {
    try {
      if (!flowId || typeof isPublic !== 'boolean') {
        return;
      }

      if (onUpdateFlowPublicStatus) {
        onUpdateFlowPublicStatus(flowId, isPublic);
      }
      
      setShareModalFlow(null);
    } catch (error) {
      alert('Erro ao alterar status público do fluxograma');
    }
  }, [onUpdateFlowPublicStatus, setShareModalFlow]);

  return {
    handleShareFlow,
    handleCloseShareModal,
    handleCloseViewerModal,
    handleToggleFlowPublic
  };
};