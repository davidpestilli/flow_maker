// Publisher.tsx - Orquestrador Principal
import { useState, useEffect, useCallback } from 'react';
import type { Node, Edge } from "reactflow";

// Importar componentes
import PublisherHeader from '../components/PublisherHeader';
import SupabasePanel from '../components/SupabasePanel';
import FlowCard from '../components/FlowCard';
import EmptyState from '../components/EmptyState';
import FeaturesInfo from '../components/FeaturesInfo';
import FlowViewerModal from '../components/FlowViewerModal';
import ShareFlowModal from '../components/ShareFlowModal';

// Importar módulos refatorados
import { 
  usePublisherState, 
  type PublisherStateHook 
} from './PublisherFiles/publisherState';

import { 
  useSupabaseHandlers, 
  type SupabaseHandlersHook 
} from './PublisherFiles/supabaseHandlers';

import { 
  useFlowHandlers, 
  type FlowHandlersHook 
} from './PublisherFiles/flowHandlers';

import { 
  useModalHandlers, 
  type ModalHandlersHook 
} from './PublisherFiles/modalHandlers';

// Reexportar tipos para manter compatibilidade
export interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
}

export interface PublisherProps {
  publishedFlows: PublishedFlow[];
  onEditFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
  onCloneFlow?: (clonedFlow: PublishedFlow) => void;
  highlightedFlowId?: string | null; // NOVA propriedade
}

const Publisher = ({ 
  publishedFlows, 
  onEditFlow, 
  onDeleteFlow,
  onSyncWithSupabase,
  onCloneFlow,
  highlightedFlowId = null, // NOVA propriedade com valor padrão
  onUpdateFlowPublicStatus
}: PublisherProps) => {
  
  // =============== ESTADOS ===============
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

  // =============== HANDLERS SUPABASE ===============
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
    onSyncWithSupabase,
    onDeleteFlow
  });

  // =============== HANDLERS DE FLUXOS ===============
  const {
    handleViewFlow,
    handleEditFlow,
    handleCloneFlow,
    handleDeleteLocalFlow
  } = useFlowHandlers({
    setViewingFlow,
    onEditFlow,
    onCloneFlow,
    onDeleteFlow
  });

  // =============== HANDLERS DE MODAIS ===============
  const {
    handleShareFlow,
    handleCloseShareModal,
    handleCloseViewerModal,
    handleToggleFlowPublic
  } = useModalHandlers({
    setShareModalFlow,
    setViewingFlow,
    onUpdateFlowPublicStatus
  });

  // =============== EFEITO DE INICIALIZAÇÃO ===============
  useEffect(() => {
    checkSupabaseConnection();
  }, [checkSupabaseConnection]);

  // =============== RENDER ===============
  return (
    <>
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflowY: 'auto',
          backgroundColor: '#f9fafb'
        }}
      >
        <div style={{ padding: '24px', paddingBottom: '48px' }}>
          <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
            
            {/* Header Principal */}
            <PublisherHeader 
              publishedFlows={publishedFlows}
              supabaseConnected={supabaseConnected}
              onToggleSupabasePanel={() => setShowSupabasePanel(!showSupabasePanel)}
            />

            {/* Painel Supabase */}
            <SupabasePanel 
              isVisible={showSupabasePanel}
              supabaseConnected={supabaseConnected}
              loadingFromSupabase={loadingFromSupabase}
              publishedFlowsCount={publishedFlows.length}
              onClose={() => setShowSupabasePanel(false)}
              onLoadFromSupabase={handleLoadFromSupabase}
              onSaveAllToSupabase={handleSaveAllToSupabase}
              onCheckConnection={checkSupabaseConnection}
            />

            {/* Lista de Fluxogramas ou Estado Vazio */}
            {publishedFlows.length === 0 ? (
              <EmptyState />
            ) : (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
                gap: '24px' 
              }}>
                {publishedFlows.map((flow) => (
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
                    onDeleteLocal={handleDeleteLocalFlow}
                    onDeleteSupabase={handleDeleteFromSupabase}
                    allFlows={publishedFlows}
                    isHighlighted={highlightedFlowId === flow.id} // NOVA propriedade
                  />
                ))}
              </div>
            )}

            {/* Informações sobre Funcionalidades */}
            <FeaturesInfo hasFlows={publishedFlows.length > 0} />

          </div>
        </div>

        {/* =============== MODAIS =============== */}
        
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
            onTogglePublic={(isPublic: boolean) => handleToggleFlowPublic(shareModalFlow.id, isPublic)}
          />
        )}

      </div>
    </>
  );
};

export default Publisher;