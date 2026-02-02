// App.tsx - Aplicação Principal Completa com Sistema de Folders INTEGRADO - CORRIGIDO
import React, { useEffect, useState, useRef } from 'react';
import { ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';

// Importar o useAppState completo
import { useAppState } from './hooks/useAppState';
import { useSlideControls } from './hooks/useSlideControls';

// Importar tipos de reconexão
import { ReconnectionMode } from './types/detachableConnections';

// Importar componentes principais
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Criacao from './pages/Criacao';
import Publisher from './pages/Publisher';
import HtmlDocument from './pages/HtmlDocument';
import PublicViewerPage from './pages/PublicViewerPage';
import PublicDocumentViewerPage from './pages/PublicDocumentViewerPage';
import AIAssistantWindow from './components/AIAssistantWindow';
import { SlideControls } from './components/SlideControls';

// Importar contexto de autenticação
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Componente de teste removido - não mais necessário

// Importar tela de login simples
import { SimpleLoginPage } from './components/SimpleLoginPage';

// Importar componente de debug (apenas desenvolvimento)
// import { DebugPublicFlows } from './components/DebugPublicFlows';

// Importar tipos necessários
import type { Node, Edge } from 'reactflow';

// Importar CSS global
import './index.css';

/**
 * Componente principal da aplicação com autenticação obrigatória
 */
const AppContent: React.FC = () => {

  // =============== ESTADO PRINCIPAL DA APLICAÇÃO ===============
  const appState = useAppState();

  // =============== CONTROLES DE SLIDE ===============
  const slideControls = useSlideControls();

  // =============== REF PARA NAVEGAÇÃO DE VOLTA ===============
  const targetFolderRef = useRef<string | null>(null);
  
  // =============== ESTADO DO SISTEMA DE RECONEXÃO ===============
  const [detachableMode, setDetachableMode] = useState(false);
  const [reconnectionMode, setReconnectionMode] = useState<ReconnectionMode>(ReconnectionMode.TARGET);
  const [startEdgeDetachingRef, setStartEdgeDetachingRef] = useState<((edgeId: string, mode: ReconnectionMode) => void) | null>(null);
  
  // =============== REF PARA ADICIONAR FORMAS ===============
  const [addShapeRef, setAddShapeRef] = useState<((shapeType: string) => void) | null>(null);
  
  // Função para cancelar operação de reconexão
  const cancelDetachableOperation = () => {
    setDetachableMode(false);
  };
  
  // Função para ativar reconexão com modo específico
  const activateReconnectionMode = (mode: ReconnectionMode, edgeId?: string) => {
    setReconnectionMode(mode);
    setDetachableMode(true);
    
    // Se temos um edgeId e a função de detaching está disponível
    if (edgeId && appState.selectedEdge && startEdgeDetachingRef) {
      // Chamar diretamente a função de detaching
      setTimeout(() => {
        startEdgeDetachingRef(edgeId, mode);
      }, 100); // Pequeno delay para garantir que o estado foi atualizado
    }
  };
  
  // Função para registrar a função de detaching do canvas
  const registerStartEdgeDetaching = (fn: (edgeId: string, mode: ReconnectionMode) => void) => {
    setStartEdgeDetachingRef(() => fn);
  };
  
  // Função para registrar a função de adicionar formas do canvas
  const registerAddShape = (fn: (shapeType: string) => void) => {
    setAddShapeRef(() => fn);
  };
  
  // Handler para adicionar forma (chamado pelo Sidebar)
  const handleAddShape = (shapeType: string) => {
    if (addShapeRef) {
      addShapeRef(shapeType);
    }
  };

  // =============== INICIALIZAÇÃO DA APLICAÇÃO ===============
  
  useEffect(() => {
    // Inicializar dados do localStorage
    appState.initializeFromStorage();
    
    // Verificar conexão Supabase
    checkSupabaseConnection();
  }, []);

  // =============== FUNÇÕES AUXILIARES ===============
  
  const checkSupabaseConnection = async () => {
    try {
      // Usar a função real de teste do Supabase
      const result = await import('./services/flowService').then(module => 
        module.FlowService.testConnection()
      );
      
      appState.setSupabaseConnected(result.success);
      
      if (result.success) {
        await appState.handleSyncWithSupabase();
      }
    } catch {
      appState.setSupabaseConnected(false);
    }
  };

  // =============== HANDLERS AUXILIARES ===============
  
  const handleFlowTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    appState.handleFlowTitleChange(e.target.value);
  };

  const handleCancelEdit = () => {
    if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
      appState.handleCancelEdit();
    }
  };

  const handleUpdateFlowPublicStatus = (flowId: string, isPublic: boolean) => {
    appState.handleUpdateFlowPublicStatus(flowId, isPublic);
  };

  const handleSyncWithSupabase = async () => {
    await appState.handleSyncWithSupabase();
  };

  // =============== DADOS PARA SIDEBAR ===============
  
  const fileData = {
    localFlowTitle: appState.flowTitle,
    showPublishSuccess: appState.showPublishSuccess,
    publishMessage: appState.publishMessage,
    handleFlowTitleChange,
    handlePublishFlow: appState.handlePublishFlow,
    nodes: appState.currentNodes,
    edges: appState.currentEdges
  };

  // =============== RENDERIZAÇÃO CONDICIONAL ===============
  
  // Modo de Visualização Pública
  if (appState.currentRoute === 'public-view' && appState.publicFlowId) {
    return (
      <PublicViewerPage 
        flowId={appState.publicFlowId} 
        onClose={appState.handleBackFromPublicView}
      />
    );
  }

  // Modo de Visualização Pública de Documentos
  if (appState.currentRoute === 'public-document-view' && appState.publicDocumentId) {
    return (
      <PublicDocumentViewerPage 
        documentId={appState.publicDocumentId} 
        onClose={appState.handleBackFromPublicDocumentView}
      />
    );
  }

  // =============== RENDERIZAÇÃO PRINCIPAL ===============
  
  return (
    <div className={`${appState.currentRoute === 'creator' ? 'h-screen overflow-hidden' : 'min-h-screen overflow-auto'} flex flex-col bg-gray-50`}>
      
      {/* =============== NAVBAR =============== */}
      <div style={slideControls.getHeaderStyle()}>
        <Navbar 
          activeTab={appState.activeTab} 
          onTabChange={appState.handleTabChange}
        />
      </div>
      
      {/* =============== CONTEÚDO PRINCIPAL =============== */}
      <div 
        className={`flex-1 flex relative ${appState.currentRoute === 'creator' ? 'overflow-hidden' : 'overflow-auto'}`}
        style={{
          height: slideControls.headerCollapsed && appState.currentRoute === 'creator' ? '100vh' : 'auto'
        }}
      >
        
        {appState.currentRoute === 'creator' ? (
          // =============== ABA CREATOR ===============
          <ReactFlowProvider>
            <>
              {/* SIDEBAR - apenas na aba FlowStudio */}
              <div 
                className="flex-shrink-0 bg-white border-r border-gray-300 h-full overflow-y-auto"
                style={slideControls.getSidebarStyle()}
              >
                <Sidebar 
                  selectedNode={appState.selectedNode}
                  selectedEdge={appState.selectedEdge}
                  selectedNodes={appState.selectedNodes}
                  selectedEdges={appState.selectedEdges}
                  headerCollapsed={slideControls.headerCollapsed}
                  onUpdateNode={appState.handleUpdateNode}
                  onUpdateEdge={appState.handleUpdateEdge}
                  onUpdateMultipleNodes={appState.handleUpdateMultipleNodes}
                  onUpdateMultipleEdges={appState.handleUpdateMultipleEdges}
                  globalTemplate={appState.globalTemplate}
                  showTemplateSuccess={false}
                  onCopyNodeTemplate={appState.copyNodeTemplate}
                  onCopyEdgeTemplate={appState.copyEdgeTemplate}
                  onApplyNodeTemplate={appState.applyNodeTemplate}
                  onApplyEdgeTemplate={appState.applyEdgeTemplate}
                  onClearTemplate={appState.handleClearTemplate}
                  flowTitle={appState.flowTitle}
                  onFlowTitleChange={appState.handleFlowTitleChange}
                  onPublishFlow={appState.handlePublishFlow}
                  nodes={appState.currentNodes}
                  edges={appState.currentEdges}
                  publishedFlows={appState.publishedFlows}
                  editingFlowId={appState.editingFlowId}
                  onCancelEdit={handleCancelEdit}
                  onUpdateCurrentData={(nodeData: unknown, edgeData: unknown) => {
                    // Atualizar referências do sidebar
                    appState.currentSidebarNodeDataRef.current = nodeData;
                    appState.currentSidebarEdgeDataRef.current = edgeData;
                  }}
                  fileData={fileData}
                  detachableMode={detachableMode}
                  setDetachableMode={setDetachableMode}
                  onCancelDetachableOperation={cancelDetachableOperation}
                  activateReconnectionMode={activateReconnectionMode}
                  reconnectionMode={reconnectionMode}
                  onAddShape={handleAddShape} // NOVO
                />
              </div>
              
              {/* CANVAS OCUPA O RESTO DO ESPAÇO */}
              <div className="flex-1 relative" style={slideControls.getCanvasStyle()}>
                <Criacao 
                  selectedNode={appState.selectedNode}
                  selectedEdge={appState.selectedEdge}
                  onNodeSelect={appState.handleNodeSelect}
                  onEdgeSelect={appState.handleEdgeSelect}
                  setUpdateNodeFunc={appState.setUpdateNodeFunc}
                  setUpdateEdgeFunc={appState.setUpdateEdgeFunc}
                  onMultipleNodesSelect={appState.handleMultipleNodesSelect}
                  onMultipleEdgesSelect={appState.handleMultipleEdgesSelect}
                  onCanvasDataUpdate={appState.handleCanvasDataUpdate}
                  setLoadCanvasDataFunc={appState.setLoadCanvasDataFunc}
                  detachableMode={detachableMode}
                  setDetachableMode={setDetachableMode}
                  onCancelDetachableOperation={cancelDetachableOperation}
                  activateReconnectionMode={activateReconnectionMode}
                  reconnectionMode={reconnectionMode}
                  startEdgeDetaching={registerStartEdgeDetaching}
                  registerAddShape={registerAddShape} // NOVO
                  headerCollapsed={slideControls.headerCollapsed}
                />
              </div>
              
              {/* =============== CONTROLES DE SLIDE =============== */}
              <SlideControls
                sidebarCollapsed={slideControls.sidebarCollapsed}
                headerCollapsed={slideControls.headerCollapsed}
                onToggleSidebar={slideControls.toggleSidebar}
                onToggleHeader={slideControls.toggleHeader}
                onToggleFullExpansion={slideControls.toggleFullExpansion}
                onResetToDefault={slideControls.resetToDefault}
              />
            </>
          </ReactFlowProvider>
          
        ) : appState.currentRoute === 'publisher' ? (
          // =============== ABA PUBLISHER COM SISTEMA DE FOLDERS ===============
          <div className="flex-1 min-h-full overflow-y-auto">
            <Publisher
              publishedFlows={appState.publishedFlows}
              onEditFlow={appState.handleEditFlow}
              onDeleteFlow={appState.handleDeleteFlow}
              onCloneFlow={appState.handleCloneFlow}
              onSyncWithSupabase={handleSyncWithSupabase}
              onUpdateFlowPublicStatus={handleUpdateFlowPublicStatus}
              highlightedFlowId={appState.highlightedFlowId}
              
              publishedDocuments={appState.publishedDocuments}
              onEditDocument={appState.handleEditDocument}
              onDeleteDocument={appState.handleDeleteDocument}
              onCloneDocument={appState.handleCloneDocument}
              onUpdateDocumentPublicStatus={appState.handleUpdateDocumentPublicStatus}
              highlightedDocumentId={appState.highlightedDocumentId}
              

              onFoldersChange={(folders) => {
                appState.setFolders(folders);
                // Sincronizar com Supabase se conectado
                if (appState.supabaseConnected) {
                  appState.handleSyncWithSupabase();
                }
              }}
              onFlowsChange={(flows) => {
                appState.setPublishedFlows(flows);
                // Sincronizar com Supabase se conectado
                if (appState.supabaseConnected) {
                  appState.handleSyncWithSupabase();
                }
              }}
              onCurrentFolderChange={(folderId) => {
                appState.setCurrentFolderId(folderId);
              }}
            />
          </div>
          
        ) : appState.currentRoute === 'htmldocument' ? (
          // =============== ABA HTMLDOCUMENT STUDIO ===============
          <HtmlDocument
            onPublishDocument={appState.handlePublishDocument}
            onDeleteDocument={appState.handleDeleteDocument}
            onEditDocument={appState.handleEditDocument}
            editDocumentId={appState.editDocumentId}
            editDocumentFolderId={(() => {
              // Se há um target folder na ref (após clique do botão voltar), usar ele
              if (targetFolderRef.current !== null) {
                const targetFolder = targetFolderRef.current;
                return targetFolder;
              }

              // Senão, calcular com base no documento sendo editado
              if (appState.editDocumentId) {
                const editedDocument = appState.publishedDocuments.find(doc => doc.id === appState.editDocumentId);
                return editedDocument?.folderId || null;
              }
              return null;
            })()}
            onClearEditDocumentId={() => appState.setEditDocumentId(null)}
            onGoBack={() => {
              // Calcular a pasta antes de limpar o editDocumentId
              let targetFolderId: string | null = null;
              if (appState.editDocumentId) {
                const editedDocument = appState.publishedDocuments.find(doc => doc.id === appState.editDocumentId);
                targetFolderId = editedDocument?.folderId || null;
              }

              // Armazenar o target folder na ref
              targetFolderRef.current = targetFolderId;

              // Limpar o editDocumentId
              appState.setEditDocumentId(null);

              // A navegação será feita automaticamente via re-render do editDocumentFolderId
            }}
            onNavigationComplete={() => {
              // Limpar a ref após a navegação ser concluída
              targetFolderRef.current = null;
            }}
          />
          
        ) : null}
      </div>

      {/* =============== AI ASSISTANT WINDOW =============== */}
      {appState.showAIGenerator && (
        <AIAssistantWindow
          onCreateFlowchart={(nodes: Node[], edges: Edge[]) => {
            // Carregar no canvas
            if (appState.loadCanvasDataFuncRef.current) {
              appState.loadCanvasDataFuncRef.current(nodes, edges);
            }
            
            // Atualizar dados atuais
            appState.setCurrentNodes(nodes);
            appState.setCurrentEdges(edges);
            
            // Navegar para FlowStudio se necessário
            if (appState.activeTab !== 'creator') {
              appState.setActiveTab('creator');
              appState.setCurrentRoute('creator');
            }
            
            // Fechar AI Assistant
            appState.setShowAIGenerator(false);
          }}
        />
      )}

      {/* =============== NOTIFICAÇÕES DE FEEDBACK =============== */}
      {appState.showPublishSuccess && (
        <div 
          className="fixed top-4 right-4 z-50 max-w-sm"
          style={{
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-green-400 text-xl">✅</span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">
                  Sucesso!
                </h3>
                <div className="mt-1 text-sm text-green-700">
                  {appState.publishMessage}
                </div>
              </div>
              <div className="ml-auto pl-3">
                <div className="-mx-1.5 -my-1.5">
                  <button
                    onClick={() => appState.setShowPublishSuccess(false)}
                    className="inline-flex rounded-md p-1.5 text-green-500 hover:bg-green-100 focus:outline-none"
                  >
                    <span className="sr-only">Fechar</span>
                    ❌
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =============== STATUS DE CONEXÃO SUPABASE =============== */}
      {/* =============== ESTILOS INLINE PARA ANIMAÇÕES =============== */}
      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        .folder-highlight {
          animation: pulse 0.6s ease-in-out;
        }
        
        .flow-highlight {
          animation: pulse 0.8s ease-in-out;
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.6);
        }
      `}</style>

    </div>
  );
};

/**
 * Componente App principal com lógica de autenticação
 */
const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppWithAuth />
    </AuthProvider>
  );
};

/**
 * Componente que decide se mostra WelcomePage ou AppContent baseado na autenticação
 */
const AppWithAuth: React.FC = () => {
  const { user, loading, isFirstLogin, clearFirstLogin } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<'creator' | 'publisher' | 'htmldocument' | 'public-view' | 'public-document-view'>('creator');
  const [publicFlowId, setPublicFlowId] = useState<string | null>(null);
  const [publicDocumentId, setPublicDocumentId] = useState<string | null>(null);
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);

  // Verificar se é uma URL pública
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      
      // Padrões para flows públicos
      const viewPatterns = [
        /#\/view\/(.+)/, 
        /\?\/view\/(.+)/, 
        /#view\/(.+)/, 
      ];
      
      for (const pattern of viewPatterns) {
        const match = hash.match(pattern);
        if (match && match[1]) {
          const flowId = match[1];
          setCurrentRoute('public-view');
          setPublicFlowId(flowId);
          setPublicDocumentId(null);
          return;
        }
      }
      
      // Padrões para documentos públicos
      const documentViewPatterns = [
        /#\/view-document\/(.+)/, 
        /\?\/view-document\/(.+)/, 
        /#view-document\/(.+)/, 
      ];
      
      for (const pattern of documentViewPatterns) {
        const match = hash.match(pattern);
        if (match && match[1]) {
          const documentId = match[1];
          setCurrentRoute('public-document-view');
          setPublicDocumentId(documentId);
          setPublicFlowId(null);
          return;
        }
      }
      
      // Reset para creator se não for URL pública
      setCurrentRoute('creator');
      setPublicFlowId(null);
      setPublicDocumentId(null);
    };

    checkRoute();

    const handleHashChange = () => checkRoute();
    const handlePopState = () => checkRoute();

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Mostrar mensagem de boas-vindas após primeiro login
  useEffect(() => {
    if (isFirstLogin && user) {
      setShowWelcomeMessage(true);
      clearFirstLogin();
      
      // Esconder mensagem após 4 segundos
      const timer = setTimeout(() => {
        setShowWelcomeMessage(false);
      }, 4000);
      
      return () => clearTimeout(timer);
    }
  }, [isFirstLogin, user, clearFirstLogin]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Carregando...</h2>
          <p className="text-gray-500">Verificando autenticação</p>
        </div>
      </div>
    );
  }

  // URLs públicas sempre funcionam, mesmo sem login
  if (currentRoute === 'public-view' && publicFlowId) {
    return (
      <PublicViewerPage 
        flowId={publicFlowId} 
        onClose={() => {
          setCurrentRoute('creator');
          setPublicFlowId(null);
          window.location.hash = '';
        }}
      />
    );
  }

  // URLs de documentos públicos sempre funcionam, mesmo sem login
  if (currentRoute === 'public-document-view' && publicDocumentId) {
    return (
      <PublicDocumentViewerPage 
        documentId={publicDocumentId} 
        onClose={() => {
          setCurrentRoute('creator');
          setPublicDocumentId(null);
          window.location.hash = '';
        }}
      />
    );
  }

  // Se não está logado, mostrar SimpleLoginPage
  if (!user) {
    return <SimpleLoginPage />;
  }

  // Se está logado, mostrar aplicação completa
  return (
    <>
      <AppContent />
      
      {/* Mensagem de boas-vindas após login */}
      {showWelcomeMessage && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg animate-slide-in">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-green-400 text-xl">🎉</span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">
                  Bem-vindo ao Flow Creator!
                </h3>
                <div className="mt-1 text-sm text-green-700">
                  Você fez login com sucesso. Comece criando seu primeiro fluxograma na aba FlowStudio.
                </div>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setShowWelcomeMessage(false)}
                  className="inline-flex rounded-md p-1.5 text-green-500 hover:bg-green-100 focus:outline-none"
                >
                  <span className="sr-only">Fechar</span>
                  ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
      
      {/* Componente de debug para desenvolvimento */}
      {/* <DebugPublicFlows /> */}
    </>
  );
};

export default App;