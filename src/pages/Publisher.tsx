// src/pages/Publisher.tsx - VERSÃO CORRIGIDA SEM ERROS
import { useEffect, useCallback } from 'react';
import type { Node, Edge } from "reactflow";

// Importar componentes existentes
import PublisherHeader from '../components/PublisherHeader';
import SupabasePanel from '../components/SupabasePanel';
import FlowCard from '../components/FlowCard';
import EmptyState from '../components/EmptyStateComponent';
import FeaturesInfo from '../components/FeaturesInfo';
import FlowViewerModal from '../components/FlowViewerModal';
import ShareFlowModal from '../components/ShareFlowModal';

// 🆕 NOVOS IMPORTS para sistema de pastas
import FolderNavigator from '../components/FolderNavigator';
import { useFolderState } from '../hooks/useFolderState';
import { usePublisherFolderState } from './PublisherFiles/folderState';
import type { Folder } from '../types/folderTypes';

// Importar módulos refatorados existentes
import { 
  usePublisherState
} from './PublisherFiles/publisherState';

import { 
  useSupabaseHandlers
} from './PublisherFiles/supabaseHandlers';

import { 
  useModalHandlers
} from './PublisherFiles/modalHandlers';

// Import do tipo PublishedFlow
import type { PublishedFlow } from '../hooks/useAppState';

// 🆕 PROPS ATUALIZADAS - Incluir handlers de pasta e documentos HTML
export interface PublisherProps {
  publishedFlows: PublishedFlow[];
  onEditFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
  onCloneFlow?: (clonedFlow: PublishedFlow) => void;
  highlightedFlowId?: string | null;
  
  
  // 🆕 NOVOS HANDLERS para pastas
  onFoldersChange?: (folders: Folder[]) => void;
  onFlowsChange?: (flows: PublishedFlow[]) => void;
  onCurrentFolderChange?: (folderId: string | null) => void; // 🆕 Para comunicar pasta atual
}

const Publisher = ({ 
  publishedFlows, 
  onEditFlow, 
  onSyncWithSupabase,
  onCloneFlow,
  highlightedFlowId = null,
  onUpdateFlowPublicStatus,
  
  
  // 🆕 NOVOS PROPS para pastas
  onFoldersChange = () => {},
  onFlowsChange = () => {},
  onCurrentFolderChange = () => {} // 🆕 Para comunicar pasta atual
}: PublisherProps) => {
  
  // =============== ESTADOS EXISTENTES ===============
  const {
    supabaseConnected,
    setSupabaseConnected,
    showSupabasePanel,
    setShowSupabasePanel,
    loadingFromSupabase,
    setLoadingFromSupabase,
    savingFlows,
    setSavingFlows,
    saveResults,
    setSaveResults,
    viewingFlow,
    setViewingFlow,
    shareModalFlow,
    setShareModalFlow,
  } = usePublisherState();

  // 🆕 ESTADOS DE PASTA
  const {
    folders,
    setFolders,
    initializeFolders,
    syncFoldersWithSupabase
  } = usePublisherFolderState();

  // 🆕 HOOK DE GERENCIAMENTO DE PASTAS
  const folderState = useFolderState({
    initialFolders: folders,
    flows: publishedFlows,
    onFoldersChange: (updatedFolders: Folder[]) => {
      console.log('📁 Publisher onFoldersChange: Atualizando', updatedFolders.length, 'pastas');
      console.log('📁 IDs atualizados:', updatedFolders.map(f => f.id));

      setFolders(updatedFolders);
      // Salvar no localStorage
      localStorage.setItem('publisherFolders', JSON.stringify(updatedFolders));
      onFoldersChange(updatedFolders);

      // ❌ REMOVIDO: Não sincronizar automaticamente pois sobrescreve as mudanças locais
      // A sincronização deve acontecer apenas na inicialização
    },
    onFlowsChange: (updatedFlows: PublishedFlow[]) => {
      onFlowsChange(updatedFlows);
    }
  });

  // =============== HANDLERS EXISTENTES ===============
  const {
    checkSupabaseConnection,
    handleLoadFromSupabase,
    handleSaveToSupabase,
    handleSaveAllToSupabase,
    handleDeleteFromSupabase
  } = useSupabaseHandlers({
    supabaseConnected,
    setSupabaseConnected,
    setLoadingFromSupabase,
    setSavingFlows,
    setSaveResults,
    publishedFlows,
    onSyncWithSupabase
  });

  // 🔧 CORRIGIDO - Handlers de fluxo simplificados sem publishedFlows
  const handleEditFlow = useCallback((flowId: string) => {
    if (!flowId) {
      return;
    }
    
    if (!onEditFlow) {
      alert('Erro: Função de edição não está disponível');
      return;
    }
    
    onEditFlow(flowId);
  }, [onEditFlow]);

  const handleCloneFlow = useCallback(async (originalFlow: PublishedFlow) => {
    
    try {
      // Gerar UUID válido para o clone
      const cloneId = HtmlDocumentService.generateDocumentId();
      
      // Criar cópia com novos IDs para nós e edges
      const clonedNodes = originalFlow.nodes.map(node => ({
        ...node,
        id: HtmlDocumentService.generateDocumentId(),
        selected: false,
        dragging: false
      }));

      // Mapear edges para usar os novos IDs dos nós
      const nodeIdMap = new Map();
      originalFlow.nodes.forEach((node, index) => {
        nodeIdMap.set(node.id, clonedNodes[index].id);
      });

      const clonedEdges = originalFlow.edges.map(edge => ({
        ...edge,
        id: HtmlDocumentService.generateDocumentId(),
        source: nodeIdMap.get(edge.source) || edge.source,
        target: nodeIdMap.get(edge.target) || edge.target,
        selected: false
      }));

      // Criar o flow clonado
      const clonedFlow: PublishedFlow = {
        ...originalFlow,
        id: cloneId,
        title: `${originalFlow.title} (Cópia)`,
        nodes: clonedNodes,
        edges: clonedEdges,
        publishedAt: new Date(),
        isPublic: false, // Clones começam como privados
        folderId: null // 🆕 Clones vão para Raiz por padrão
      };


      // Notificar o componente pai
      if (onCloneFlow) {
        onCloneFlow(clonedFlow);
      }

      // Feedback visual
      alert(`✅ Fluxograma "${originalFlow.title}" clonado com sucesso!\n\n📝 O clone foi criado como "${clonedFlow.title}"`);
      
    } catch (error) {
      alert('❌ Erro ao clonar o fluxograma. Tente novamente.');
    }
  }, [onCloneFlow]);

  const {
    handleShareFlow,
    handleCloseViewerModal,
    handleCloseShareModal,
  } = useModalHandlers({
    setViewingFlow,
    setShareModalFlow,
    onUpdateFlowPublicStatus,
  });

  const handleViewFlow = (flow: PublishedFlow) => {
    setViewingFlow(flow);
  };

  const handleToggleFlowPublic = (flowId: string, isPublic: boolean) => {
    if (onUpdateFlowPublicStatus) {
      onUpdateFlowPublicStatus(flowId, isPublic);
    }
  };


  // =============== INICIALIZAÇÃO ===============
  useEffect(() => {
    checkSupabaseConnection();
    initializeFolders(); // 🆕 Inicializar pastas
  }, []);

  // 🆕 COMUNICAR MUDANÇAS NA PASTA ATUAL
  useEffect(() => {
    onCurrentFolderChange(folderState.navigationState.currentFolderId);
  }, [folderState.navigationState.currentFolderId, onCurrentFolderChange]);

  // 🆕 CÁLCULOS PARA EXIBIÇÃO
  // Determinar quais fluxos mostrar baseado na pasta atual
  const flowsToDisplay = folderState.navigationState.currentFolderId
    ? folderState.currentFolderFlows  // Se está numa pasta específica, mostrar fluxos dessa pasta
    : publishedFlows.filter(flow => flow.folderId === null); // Se está na Raiz, mostrar fluxos sem pasta


  // =============== RENDER ===============
  return (
    <>
      <div style={{ 
        backgroundColor: '#f9fafb',
        padding: '24px'
      }}>
        {/* =============== PAINEL SUPABASE =============== */}
        {showSupabasePanel && (
          <SupabasePanel
            isVisible={showSupabasePanel}
            onClose={() => setShowSupabasePanel(false)}
            supabaseConnected={supabaseConnected}
            loadingFromSupabase={loadingFromSupabase}
            onLoadFromSupabase={handleLoadFromSupabase}
            onSaveAllToSupabase={handleSaveAllToSupabase}
            onCheckConnection={checkSupabaseConnection}
            publishedFlowsCount={publishedFlows.length}
          />
        )}

        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          
          {/* =============== HEADER COM ESTATÍSTICAS =============== */}
          <PublisherHeader 
            publishedFlows={publishedFlows}
            supabaseConnected={supabaseConnected}
            onToggleSupabasePanel={() => setShowSupabasePanel(!showSupabasePanel)}
          />

          {/* 🆕 NAVEGADOR DE PASTAS */}
          <FolderNavigator
            foldersWithStats={folderState.foldersInCurrentLocation}
            navigationState={folderState.navigationState}
            breadcrumbs={folderState.breadcrumbs}
            onNavigateToFolder={folderState.navigateToFolder}
            onNavigateToParent={folderState.navigateToParent}
            onNavigateToRoot={folderState.navigateToRoot}
            onCreateFolder={folderState.createFolder}
            onDeleteSelectedFolders={folderState.deleteSelectedFolders}
            onCopyFolder={folderState.copyFolder}
            onToggleFolderSelection={folderState.toggleFolderSelection}
            onSelectAllFolders={folderState.selectAllFolders}
            onClearSelection={folderState.clearSelection}
            hasSelectedFolders={folderState.hasSelectedFolders}
            canNavigateBack={folderState.canNavigateBack}
            isAtRoot={folderState.isAtRoot}
          />

          <div style={{ marginTop: '32px' }}>
            
            {/* =============== ÁREA DE CONTEÚDO =============== */}
            {flowsToDisplay.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                {/* Seção de Fluxogramas */}
                {flowsToDisplay.length > 0 && (
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '1.25rem', 
                      fontWeight: '600', 
                      color: '#1f2937', 
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      🔄 Fluxogramas ({flowsToDisplay.length})
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
                      gap: '24px' 
                    }}>
                      {flowsToDisplay.map((flow) => (
                        <FlowCard
                          key={flow.id}
                          flow={flow}
                          isSaving={savingFlows.has(flow.id)}
                          saveResult={saveResults.get(flow.id)}
                          supabaseConnected={supabaseConnected}
                          onView={handleViewFlow}
                          onEdit={handleEditFlow}
                          onShare={handleShareFlow}
                          onClone={handleCloneFlow}
                          onSaveToSupabase={handleSaveToSupabase}
                          onDeleteSupabase={handleDeleteFromSupabase}
                          allFlows={publishedFlows}
                          isHighlighted={highlightedFlowId === flow.id}
                          // 🆕 PROPS para sistema de pastas
                          availableFolders={folderState.dropdownOptions}
                          onMoveToFolder={folderState.moveFlowToFolder}
                          currentFolderId={flow.folderId}
                        />
                      ))}
                    </div>
                  </div>
                )}

              </>
            )}

            {/* Informações sobre Funcionalidades */}
            <FeaturesInfo hasFlows={publishedFlows.length > 0} />

          </div>
        </div>

        {/* =============== MODAIS EXISTENTES =============== */}
        
        {/* Modal do Visualizador Interativo */}
        <FlowViewerModal 
          viewingFlow={viewingFlow}
          publishedFlows={publishedFlows}
          onClose={handleCloseViewerModal}
        />

        {/* Modal de Compartilhamento */}
        {shareModalFlow && (
          <ShareFlowModal
            key={shareModalFlow.id}
            flowId={shareModalFlow.id}
            flowTitle={shareModalFlow.title}
            isPublic={shareModalFlow.isPublic || false}
            onClose={handleCloseShareModal}
            onTogglePublic={(isPublic) => handleToggleFlowPublic(shareModalFlow.id, isPublic)}
          />
        )}


      </div>
    </>
  );
};

export default Publisher;