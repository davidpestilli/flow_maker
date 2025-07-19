// App.tsx - Aplicação Principal Completa com Sistema de Folders INTEGRADO - CORRIGIDO
import React, { useEffect, useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';

// Importar o useAppState completo
import { useAppState } from './hooks/useAppState';

// Importar tipos de reconexão
import { ReconnectionMode } from './types/detachableConnections';

// Importar componentes principais
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Criacao from './pages/Criacao';
import Publisher from './pages/Publisher';
import PublicViewerPage from './pages/PublicViewerPage';
import AIAssistantWindow from './components/AIAssistantWindow';

// Importar tipos necessários
import type { Node, Edge } from 'reactflow';

// Importar CSS global
import './index.css';

/**
 * Componente principal da aplicação
 * Integra completamente o sistema de folders com todas as funcionalidades existentes
 */
const App: React.FC = () => {
  
  // =============== ESTADO PRINCIPAL DA APLICAÇÃO ===============
  const appState = useAppState();
  
  // =============== ESTADO DO SISTEMA DE RECONEXÃO ===============
  const [detachableMode, setDetachableMode] = useState(false);
  const [reconnectionMode, setReconnectionMode] = useState<ReconnectionMode>(ReconnectionMode.TARGET);
  const [startEdgeDetachingRef, setStartEdgeDetachingRef] = useState<((edgeId: string, mode: ReconnectionMode) => void) | null>(null);
  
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
      console.log(`🔗 Modo de reconexão ${mode} ativado para edge: ${edgeId}`);
      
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

  // =============== INICIALIZAÇÃO DA APLICAÇÃO ===============
  
  useEffect(() => {
    console.log('🚀 Inicializando aplicação com sistema de folders...');
    
    // Inicializar dados do localStorage
    appState.initializeFromStorage();
    
    // Verificar conexão Supabase
    checkSupabaseConnection();
    
    console.log('✅ Aplicação inicializada com sucesso!');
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
      } else {
        console.log('⚠️ Supabase não conectado:', result.error);
      }
    } catch (error) {
      console.error('❌ Erro ao verificar conexão Supabase:', error);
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
    console.log(`🔄 Atualizando status público do fluxo ${flowId}: ${isPublic}`);
    appState.handleUpdateFlowPublicStatus(flowId, isPublic);
  };

  const handleSyncWithSupabase = async () => {
    console.log('🔄 Sincronizando com Supabase...');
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

  // =============== RENDERIZAÇÃO PRINCIPAL ===============
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      
      {/* =============== NAVBAR =============== */}
      <Navbar 
        activeTab={appState.activeTab} 
        onTabChange={appState.handleTabChange}
      />
      
      {/* =============== CONTEÚDO PRINCIPAL =============== */}
      <div className="flex-1 flex">
        
        {appState.currentRoute === 'creator' ? (
          // =============== ABA CREATOR ===============
          <ReactFlowProvider>
            <>
              {/* SIDEBAR - apenas na aba Creator */}
              <div className="w-80 flex-shrink-0 bg-white border-r border-gray-300 h-screen overflow-y-auto">
                <Sidebar 
                  selectedNode={appState.selectedNode}
                  selectedEdge={appState.selectedEdge}
                  selectedNodes={appState.selectedNodes}
                  selectedEdges={appState.selectedEdges}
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
                  onUpdateCurrentData={(nodeData: any, edgeData: any) => {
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
                  startEdgeDetaching={registerStartEdgeDetaching}
                />
              </div>
              
              {/* CANVAS OCUPA O RESTO DO ESPAÇO */}
              <div className="flex-1" style={{ height: '100vh' }}>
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
                />
              </div>
            </>
          </ReactFlowProvider>
          
        ) : appState.currentRoute === 'publisher' ? (
          // =============== ABA PUBLISHER COM SISTEMA DE FOLDERS ===============
          <div className="flex-1 min-h-full">
            <Publisher
              publishedFlows={appState.publishedFlows}
              onEditFlow={appState.handleEditFlow}
              onDeleteFlow={appState.handleDeleteFlow}
              onCloneFlow={appState.handleCloneFlow}
              onSyncWithSupabase={handleSyncWithSupabase}
              onUpdateFlowPublicStatus={handleUpdateFlowPublicStatus}
              highlightedFlowId={appState.highlightedFlowId}
              

              onFoldersChange={(folders) => {
                console.log('📁 Atualizando folders:', folders.length);
                appState.setFolders(folders);
                // Sincronizar com Supabase se conectado
                if (appState.supabaseConnected) {
                  appState.handleSyncWithSupabase();
                }
              }}
              onFlowsChange={(flows) => {
                console.log('📄 Atualizando fluxos:', flows.length);
                appState.setPublishedFlows(flows);
                // Sincronizar com Supabase se conectado
                if (appState.supabaseConnected) {
                  appState.handleSyncWithSupabase();
                }
              }}
              onCurrentFolderChange={(folderId) => {
                console.log('📁 App: Recebendo mudança de pasta atual:', folderId || 'Raiz');
                console.log('📁 App: Pasta atual antes da mudança:', appState.currentFolderId || 'Raiz');
                appState.setCurrentFolderId(folderId);
                console.log('📁 App: Pasta atual após mudança:', folderId || 'Raiz');
              }}
            />
          </div>
          
        ) : null}
      </div>

      {/* =============== AI ASSISTANT WINDOW =============== */}
      {appState.showAIGenerator && (
        <AIAssistantWindow
          onCreateFlowchart={(nodes: Node[], edges: Edge[]) => {
            console.log('🤖 Fluxograma gerado por IA:', { nodes: nodes.length, edges: edges.length });
            
            // Carregar no canvas
            if (appState.loadCanvasDataFuncRef.current) {
              appState.loadCanvasDataFuncRef.current(nodes, edges);
            }
            
            // Atualizar dados atuais
            appState.setCurrentNodes(nodes);
            appState.setCurrentEdges(edges);
            
            // Navegar para Creator se necessário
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

export default App;