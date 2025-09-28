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
import HtmlDocumentViewerModal from '../components/HtmlDocumentViewerModal';
import ShareDocumentModal from '../components/ShareDocumentModal';
import { HtmlDocumentService } from '../services/htmlDocumentService';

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

// 🔧 CORRIGIDO - Import correto do PublishedFlow e PublishedDocument
import type { PublishedFlow } from '../hooks/useAppState';
import type { PublishedDocument } from '../types/publishedDocument';
import HtmlDocumentCard from '../components/HtmlDocumentCard';

// 🆕 PROPS ATUALIZADAS - Incluir handlers de pasta e documentos HTML
export interface PublisherProps {
  publishedFlows: PublishedFlow[];
  onEditFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
  onCloneFlow?: (clonedFlow: PublishedFlow) => void;
  highlightedFlowId?: string | null;
  
  // 🆕 PROPS para documentos HTML
  publishedDocuments?: PublishedDocument[];
  onEditDocument?: (documentId: string) => void;
  onDeleteDocument?: (documentId: string) => void;
  onSyncDocumentsWithSupabase?: (documents: PublishedDocument[]) => void;
  onUpdateDocumentPublicStatus?: (documentId: string, isPublic: boolean) => void;
  onCloneDocument?: (clonedDocument: PublishedDocument) => void;
  onDocumentsChange?: (documents: PublishedDocument[]) => void; // 🆕 Para atualização em tempo real
  highlightedDocumentId?: string | null;
  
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
  
  // 🆕 PROPS para documentos HTML
  publishedDocuments = [],
  onEditDocument,
  onDeleteDocument,
  onSyncDocumentsWithSupabase,
  onCloneDocument,
  highlightedDocumentId = null,
  onUpdateDocumentPublicStatus,
  onDocumentsChange = () => {}, // 🆕 Para atualização em tempo real
  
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
    viewingDocument,
    setViewingDocument,
    shareModalDocument,
    setShareModalDocument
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
    handleShareDocument,
    handleCloseShareDocumentModal,
    handleToggleDocumentPublic
  } = useModalHandlers({
    setViewingFlow,
    setShareModalFlow,
    onUpdateFlowPublicStatus,
    setShareModalDocument,
    onUpdateDocumentPublicStatus
  });

  const handleViewFlow = (flow: PublishedFlow) => {
    setViewingFlow(flow);
  };

  const handleToggleFlowPublic = (flowId: string, isPublic: boolean) => {
    if (onUpdateFlowPublicStatus) {
      onUpdateFlowPublicStatus(flowId, isPublic);
    }
  };

  // =============== 🆕 HANDLERS DE DOCUMENTOS HTML ===============
  
  const handleEditDocument = useCallback((documentId: string) => {
    if (!documentId) {
      return;
    }
    
    if (!onEditDocument) {
      alert('Erro: Função de edição de documentos não está disponível');
      return;
    }
    
    onEditDocument(documentId);
  }, [onEditDocument]);

  const handleCloneDocument = useCallback(async (originalDocument: PublishedDocument) => {
    try {
      // Gerar UUID válido para o clone
      const cloneId = HtmlDocumentService.generateDocumentId();
      
      // Criar cópia do documento
      const clonedDocument: PublishedDocument = {
        ...originalDocument,
        id: cloneId,
        title: `${originalDocument.title} (Cópia)`,
        publishedAt: new Date(),
        isPublic: false, // Clones começam como privados
        folderId: null // 🆕 Clones vão para Raiz por padrão
      };

      // Notificar o componente pai
      if (onCloneDocument) {
        onCloneDocument(clonedDocument);
      }

      // Feedback visual
      alert(`✅ Documento "${originalDocument.title}" clonado com sucesso!\n\n📝 O clone foi criado como "${clonedDocument.title}"`);
      
    } catch (error) {
      alert('❌ Erro ao clonar o documento. Tente novamente.');
    }
  }, [onCloneDocument]);

  const handleViewDocument = (document: PublishedDocument) => {
    console.log('Abrindo modal de visualização para documento:', document.title);
    setViewingDocument(document);
  };


  const handleSaveDocumentToSupabase = (documentId: string) => {
    console.log('Salvando documento no Supabase:', documentId);
    alert('Salvamento de documentos no Supabase será implementado em breve.');
  };

  const handleDeleteDocumentFromSupabase = async (documentId: string) => {
    const document = publishedDocuments.find(doc => doc.id === documentId);
    if (!document) {
      alert('Documento não encontrado');
      return;
    }

    const confirmed = confirm(`Tem certeza que deseja deletar o documento "${document.title}"?\n\nEsta ação não pode ser desfeita e o documento será removido permanentemente do Supabase.`);
    if (!confirmed) {
      return;
    }

    try {
      const result = await HtmlDocumentService.deleteDocument(documentId);
      
      if (result.success) {
        // Notificar o componente pai para remover o documento da lista
        if (onDeleteDocument) {
          onDeleteDocument(documentId);
        }
        console.log('✅ Documento deletado do Supabase com sucesso');
        alert('Documento deletado com sucesso!');
      } else {
        alert(`Erro ao deletar documento do Supabase:\n\n${result.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      alert(`Erro inesperado ao deletar documento:\n\n${errorMessage}`);
      console.error('❌ Erro ao deletar documento do Supabase:', error);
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

  // 🆕 Determinar quais documentos mostrar baseado na pasta atual
  const documentsToDisplay = folderState.navigationState.currentFolderId
    ? publishedDocuments.filter(doc => doc.folderId === folderState.navigationState.currentFolderId)
    : publishedDocuments.filter(doc => doc.folderId === null); // Se está na Raiz, mostrar documentos sem pasta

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
            {flowsToDisplay.length === 0 && documentsToDisplay.length === 0 ? (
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

                {/* 🆕 Seção de Documentos HTML */}
                {documentsToDisplay.length > 0 && (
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
                      📄 Documentos HTML ({documentsToDisplay.length})
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
                      gap: '24px' 
                    }}>
                      {documentsToDisplay.map((document) => (
                        <HtmlDocumentCard
                          key={document.id}
                          document={document}
                          isSaving={false} // TODO: implementar sistema de saving para documentos
                          saveResult={undefined} // TODO: implementar sistema de resultados para documentos
                          supabaseConnected={supabaseConnected}
                          onView={handleViewDocument}
                          onEdit={handleEditDocument}
                          onShare={handleShareDocument}
                          onClone={handleCloneDocument}
                          onSaveToSupabase={handleSaveDocumentToSupabase}
                          onDeleteSupabase={handleDeleteDocumentFromSupabase}
                          allDocuments={publishedDocuments}
                          isHighlighted={highlightedDocumentId === document.id}
                          // 🆕 PROPS para sistema de pastas
                          availableFolders={folderState.dropdownOptions}
                          onMoveToFolder={async (docId, folderId) => {
                            try {
                              const result = await folderState.moveDocumentToFolder(
                                docId,
                                folderId,
                                publishedDocuments,
                                (updatedDocs) => {
                                  // 🔧 CORRIGIDO: Usar onDocumentsChange para atualização em tempo real
                                  onDocumentsChange(updatedDocs);
                                },
                                { context: 'publisher' } // 🆕 Especificar contexto Publisher
                              );
                              
                              if (result.success) {
                                console.log('✅ Documento movido com sucesso');
                              } else {
                                console.error('❌ Erro ao mover documento:', result.error);
                                alert(`Erro ao mover documento: ${result.error}`);
                              }
                            } catch (error) {
                              console.error('❌ Erro inesperado ao mover documento:', error);
                              alert('Erro inesperado ao mover documento. Tente novamente.');
                            }
                          }}
                          currentFolderId={document.folderId}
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

        {/* Modal de Compartilhamento de Documentos HTML */}
        {shareModalDocument && (
          <ShareDocumentModal
            key={shareModalDocument.id}
            documentId={shareModalDocument.id}
            documentTitle={shareModalDocument.title}
            isPublic={shareModalDocument.isPublic || false}
            onClose={handleCloseShareDocumentModal}
            onTogglePublic={(isPublic) => handleToggleDocumentPublic(shareModalDocument.id, isPublic)}
          />
        )}

        {/* Modal do Visualizador de Documentos HTML */}
        <HtmlDocumentViewerModal
          viewingDocument={viewingDocument}
          onClose={() => setViewingDocument(null)}
        />

      </div>
    </>
  );
};

export default Publisher;