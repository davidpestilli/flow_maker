// AppTsx/appRenderModule.tsx - Lógica de Renderização
import React from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Criacao from "../pages/Criacao";
import Publisher from "../pages/Publisher";
import PublicViewerPage from "../pages/PublicViewerPage";
import AIAssistantWindow from '../components/AIAssistantWindow';

export const AppRenderModule = (appState: any, appHandlers: any) => {
  // =============== VERIFICAR ROTA PÚBLICA ===============
  if (appState.currentRoute === 'public-view' && appState.publicFlowId) {
    return (
      <PublicViewerPage 
        flowId={appState.publicFlowId} 
        onClose={appState.handleBackFromPublicView}
      />
    );
  }

  // =============== PREPARAR DADOS PARA O SIDEBAR ===============
  const fileData = {
    localFlowTitle: appState.flowTitle,
    showPublishSuccess: appState.showPublishSuccess,
    publishMessage: appState.publishMessage,
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      appState.setFlowTitle(e.target.value);
    },
    handlePublishFlow: appHandlers.handlePublishFlow,
    nodes: appState.currentNodes,
    edges: appState.currentEdges
  };

  // =============== RENDERIZAÇÃO PRINCIPAL ===============
  return (
    <div className="h-screen flex flex-col">
      <Navbar activeTab={appState.activeTab} onTabChange={appHandlers.handleTabChange} />
      
      <div className="flex-1 flex overflow-hidden">
        {appState.currentRoute === 'creator' ? (
          <>
            {/* SIDEBAR - apenas na aba Creator */}
            <div className="w-80 flex-shrink-0 bg-white border-r border-gray-300 h-full">
              <Sidebar 
                selectedNode={appState.selectedNode}
                selectedEdge={appState.selectedEdge}
                selectedNodes={appState.selectedNodes}
                selectedEdges={appState.selectedEdges}
                onUpdateNode={appHandlers.handleUpdateNode}
                onUpdateEdge={appHandlers.handleUpdateEdge}
                onUpdateMultipleNodes={appHandlers.handleUpdateMultipleNodes}
                onUpdateMultipleEdges={appHandlers.handleUpdateMultipleEdges}
                globalTemplate={appState.globalTemplate}
                showTemplateSuccess={appState.showTemplateSuccess}
                onCopyNodeTemplate={appState.copyNodeTemplate}
                onCopyEdgeTemplate={appState.copyEdgeTemplate}
                onApplyNodeTemplate={appState.applyNodeTemplate}
                onApplyEdgeTemplate={appState.applyEdgeTemplate}
                onClearTemplate={appHandlers.handleClearTemplate}
                flowTitle={appState.flowTitle}
                onFlowTitleChange={appHandlers.handleFlowTitleChange}
                onPublishFlow={appHandlers.handlePublishFlow}
                nodes={appState.currentNodes}
                edges={appState.currentEdges}
                publishedFlows={appState.publishedFlows}
                editingFlowId={appState.editingFlowId}
                onCancelEdit={appHandlers.handleCancelEdit}
                onUpdateCurrentData={appState.updateCurrentSidebarData}
                fileData={fileData}
              />
            </div>
            
            {/* CANVAS OCUPA O RESTO DO ESPAÇO */}
            <div className="flex-1 h-full">
              <Criacao 
                selectedNode={appState.selectedNode}
                selectedEdge={appState.selectedEdge}
                onNodeSelect={appHandlers.handleNodeSelect}
                onEdgeSelect={appHandlers.handleEdgeSelect}
                setUpdateNodeFunc={appHandlers.setUpdateNodeFunc}
                setUpdateEdgeFunc={appHandlers.setUpdateEdgeFunc}
                onMultipleNodesSelect={appHandlers.handleMultipleNodesSelect}
                onMultipleEdgesSelect={appHandlers.handleMultipleEdgesSelect}
                onCanvasDataUpdate={appHandlers.handleCanvasDataUpdate}
                setLoadCanvasDataFunc={appHandlers.setLoadCanvasDataFunc}
              />
            </div>
          </>
        ) : appState.currentRoute === 'publisher' ? (
          <div style={{ position: 'relative', flex: 1 }}>
            <Publisher 
              publishedFlows={appState.publishedFlows}
              onEditFlow={appHandlers.handleEditFlow}
              onDeleteFlow={appHandlers.handleDeleteFlow}
              onSyncWithSupabase={appHandlers.handleSyncWithSupabase}
              onUpdateFlowPublicStatus={appHandlers.handleUpdateFlowPublicStatus}
              onCloneFlow={appHandlers.handleCloneFlow}
              highlightedFlowId={appState.highlightedFlowId}
              // 🆕 PROPS para documentos HTML
              publishedDocuments={appState.publishedDocuments}
              onDocumentsChange={appHandlers.handleDocumentsChange}
            />
          </div>
        ) : null}
      </div>

      {/* Assistente IA - Disponível apenas na aba Creator */}
      {appState.activeTab === 'creator' && appState.currentRoute === 'creator' && (
        <AIAssistantWindow onCreateFlowchart={appHandlers.handleCreateFlowchart} />
      )}
    </div>
  );
};