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

// 🔧 CORRIGIDO - Import correto do PublishedFlow
import type { PublishedFlow } from '../hooks/useAppState';

// 🆕 PROPS ATUALIZADAS - Incluir handlers de pasta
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
  // 🆕 NOVOS PROPS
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
    setShareModalFlow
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
      setFolders(updatedFolders);
      // Salvar no localStorage
      localStorage.setItem('publisherFolders', JSON.stringify(updatedFolders));
      onFoldersChange(updatedFolders);
      
      // Sincronizar com Supabase em background
      syncFoldersWithSupabase().catch(error => {
        console.error('Erro na sincronização automática:', error);
      });
    },
    onFlowsChange: (updatedFlows: PublishedFlow[]) => {
      console.log('🔄 Publisher: onFlowsChange chamado', {
        flowsCount: updatedFlows.length,
        currentFolderId: folderState.navigationState.currentFolderId,
        timestamp: new Date().toISOString()
      });
      console.log('🔄 Publisher: Pasta atual antes de onFlowsChange:', folderState.navigationState.currentFolderId);
      
      onFlowsChange(updatedFlows);
      
      console.log('🔄 Publisher: Pasta atual depois de onFlowsChange:', folderState.navigationState.currentFolderId);
      
      // Verificar se o estado foi alterado após onFlowsChange
      setTimeout(() => {
        console.log('🔄 Publisher: Estado após timeout (50ms):', folderState.navigationState.currentFolderId);
      }, 50);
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
    console.log('📝 Publisher: Solicitando edição do fluxo:', flowId);
    
    if (!flowId) {
      console.error('❌ ID do fluxo inválido');
      return;
    }
    
    if (!onEditFlow) {
      console.error('❌ Função onEditFlow não disponível');
      alert('Erro: Função de edição não está disponível');
      return;
    }
    
    console.log('⚡ Chamando onEditFlow...');
    onEditFlow(flowId);
  }, [onEditFlow]);

  const handleCloneFlow = useCallback(async (originalFlow: PublishedFlow) => {
    console.log('📄 Publisher: Iniciando clonagem do fluxo:', originalFlow.id);
    
    try {
      // Gerar ID único para o clone
      const cloneId = `flow-${Date.now()}-clone`;
      
      // Criar cópia com novos IDs para nós e edges
      const clonedNodes = originalFlow.nodes.map(node => ({
        ...node,
        id: `${node.id}-clone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
        id: `${edge.id}-clone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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

      console.log('✅ Flow clonado criado:', clonedFlow);

      // Notificar o componente pai
      if (onCloneFlow) {
        onCloneFlow(clonedFlow);
      }

      // Feedback visual
      alert(`✅ Fluxograma "${originalFlow.title}" clonado com sucesso!\n\n📝 O clone foi criado como "${clonedFlow.title}"`);
      
    } catch (error) {
      console.error('❌ Erro ao clonar flow:', error);
      alert('❌ Erro ao clonar o fluxograma. Tente novamente.');
    }
  }, [onCloneFlow]);

  const {
    handleShareFlow,
    handleCloseViewerModal,
    handleCloseShareModal
  } = useModalHandlers({
    setViewingFlow,
    setShareModalFlow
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
    console.log('🔄 Publisher: useEffect currentFolderId disparado', {
      currentFolderId: folderState.navigationState.currentFolderId,
      timestamp: new Date().toISOString()
    });
    console.log('🔄 Publisher: Comunicando mudança de pasta atual:', folderState.navigationState.currentFolderId);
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
            
            {/* =============== ÁREA DE FLUXOGRAMAS =============== */}
            {flowsToDisplay.length === 0 ? (
              <EmptyState />
            ) : (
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