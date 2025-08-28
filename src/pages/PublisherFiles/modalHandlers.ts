// PainelResumo/modalHandlers.ts - Handlers de Modais
import { useCallback } from 'react';
import type { PublishedFlow } from '../Publisher';
import type { PublishedDocument } from '../../types/publishedDocument';

export interface ModalHandlersProps {
  setShareModalFlow: (flow: PublishedFlow | null) => void;
  setViewingFlow: (flow: PublishedFlow | null) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
  // Props para documentos
  setShareModalDocument: (document: PublishedDocument | null) => void;
  onUpdateDocumentPublicStatus?: (documentId: string, isPublic: boolean) => void;
}

export interface ModalHandlersHook {
  handleShareFlow: (flow: PublishedFlow) => void;
  handleCloseShareModal: () => void;
  handleCloseViewerModal: () => void;
  handleToggleFlowPublic: (flowId: string, isPublic: boolean) => void;
  // Handlers para documentos
  handleShareDocument: (document: PublishedDocument) => void;
  handleCloseShareDocumentModal: () => void;
  handleToggleDocumentPublic: (documentId: string, isPublic: boolean) => void;
}

export const useModalHandlers = ({
  setShareModalFlow,
  setViewingFlow,
  onUpdateFlowPublicStatus,
  setShareModalDocument,
  onUpdateDocumentPublicStatus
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

  // Handlers para documentos
  const handleShareDocument = useCallback((document: PublishedDocument) => {
    try {
      if (!document || !document.id || !document.title) {
        alert('Erro: Dados do documento inválidos');
        return;
      }

      const safeDocument = {
        ...document,
        isPublic: Boolean(document.isPublic)
      };

      setShareModalDocument(safeDocument);
    } catch (error) {
      alert('Erro ao abrir modal de compartilhamento');
    }
  }, [setShareModalDocument]);

  const handleCloseShareDocumentModal = useCallback(() => {
    setShareModalDocument(null);
  }, [setShareModalDocument]);

  const handleToggleDocumentPublic = useCallback((documentId: string, isPublic: boolean) => {
    try {
      if (!documentId || typeof isPublic !== 'boolean') {
        return;
      }

      if (onUpdateDocumentPublicStatus) {
        onUpdateDocumentPublicStatus(documentId, isPublic);
      }
      
      setShareModalDocument(null);
    } catch (error) {
      alert('Erro ao alterar status público do documento');
    }
  }, [onUpdateDocumentPublicStatus, setShareModalDocument]);

  return {
    handleShareFlow,
    handleCloseShareModal,
    handleCloseViewerModal,
    handleToggleFlowPublic,
    handleShareDocument,
    handleCloseShareDocumentModal,
    handleToggleDocumentPublic
  };
};