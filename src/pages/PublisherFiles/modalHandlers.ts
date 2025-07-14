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
    console.log('handleShareFlow called with flow:', flow.id, flow.title);
    
    try {
      if (!flow || !flow.id || !flow.title) {
        console.error('Flow data invalid:', flow);
        alert('Erro: Dados do fluxograma inválidos');
        return;
      }

      const safeFlow = {
        ...flow,
        isPublic: Boolean(flow.isPublic)
      };

      console.log('Setting shareModalFlow to:', safeFlow);
      setShareModalFlow(safeFlow);
    } catch (error) {
      console.error('Error in handleShareFlow:', error);
      alert('Erro ao abrir modal de compartilhamento');
    }
  }, [setShareModalFlow]);

  const handleCloseShareModal = useCallback(() => {
    console.log('handleCloseShareModal called');
    setShareModalFlow(null);
  }, [setShareModalFlow]);

  const handleCloseViewerModal = useCallback(() => {
    setViewingFlow(null);
  }, [setViewingFlow]);

  const handleToggleFlowPublic = useCallback((flowId: string, isPublic: boolean) => {
    console.log('handleToggleFlowPublic called:', { flowId, isPublic });
    
    try {
      if (!flowId || typeof isPublic !== 'boolean') {
        console.error('Invalid parameters:', { flowId, isPublic });
        return;
      }

      if (onUpdateFlowPublicStatus) {
        onUpdateFlowPublicStatus(flowId, isPublic);
      }
      
      setShareModalFlow(null);
      
      console.log('Flow public status updated successfully');
    } catch (error) {
      console.error('Error in handleToggleFlowPublic:', error);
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