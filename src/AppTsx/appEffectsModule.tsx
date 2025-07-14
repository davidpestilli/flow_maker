// AppTsx/appEffectsModule.tsx - Efeitos e Side Effects
import { useEffect } from "react";

export const AppEffectsModule = (appState: any, appHandlers: any) => {
  // =============== EFEITO PARA CARREGAR DADOS PENDENTES ===============
  useEffect(() => {
    if (appState.pendingFlowData && appState.loadCanvasDataFuncRef.current) {
      appState.loadCanvasDataFuncRef.current(appState.pendingFlowData.nodes, appState.pendingFlowData.edges);
      appState.setPendingFlowData(null); // Limpar dados pendentes
    }
  }, [appState.pendingFlowData, appState.loadCanvasDataFuncRef.current]);

  // =============== EFEITO PARA VERIFICAR CONEXÃO SUPABASE ===============
  useEffect(() => {
    appHandlers.checkSupabaseConnection();
  }, []);

  return null; // Este módulo não renderiza nada, apenas executa efeitos
};