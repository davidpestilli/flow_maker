// PainelResumo/sidebarFileStates.ts - Estados específicos para arquivos
import { useState, useEffect } from "react";

export const useSidebarFileStates = (flowTitle: string) => {
  // Estados para arquivos
  const [localFlowTitle, setLocalFlowTitle] = useState(flowTitle);
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);

  // Sincronizar título local com o título global
  useEffect(() => {
    setLocalFlowTitle(flowTitle);
  }, [flowTitle]);

  return {
    // Estados
    localFlowTitle, setLocalFlowTitle,
    showPublishSuccess, setShowPublishSuccess
  };
};