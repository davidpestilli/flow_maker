// Publisher.tsx - Refatorado como orquestrador de componentes
import { useState, useEffect, useCallback } from 'react';
import type { Node, Edge } from "reactflow";
import { FlowService } from '../services/flowService';

// Componentes refatorados
import PublisherHeader from '../components/PublisherHeader';
import SupabasePanel from '../components/SupabasePanel';
import FlowCard from '../components/FlowCard';
import EmptyState from '../components/EmptyState';
import FeaturesInfo from '../components/FeaturesInfo';
import FlowViewerModal from '../components/FlowViewerModal';
import ShareFlowModal from '../components/ShareFlowModal';
import ExportModal from '../components/ExportModal';

interface PublishedFlow {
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

interface PublisherProps {
  publishedFlows: PublishedFlow[];
  onEditFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
  onCloneFlow?: (clonedFlow: PublishedFlow) => void;
}

const Publisher = ({ 
  publishedFlows, 
  onEditFlow, 
  onDeleteFlow,
  onSyncWithSupabase,
  onCloneFlow,
  onUpdateFlowPublicStatus
}: PublisherProps) => {
  // Estados para Supabase
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [showSupabasePanel, setShowSupabasePanel] = useState(false);
  const [loadingFromSupabase, setLoadingFromSupabase] = useState(false);
  const [savingFlows, setSavingFlows] = useState<Set<string>>(new Set());
  const [saveResults, setSaveResults] = useState<Map<string, { success: boolean; message: string }>>(new Map());

  // Estados para Modais
  const [viewingFlow, setViewingFlow] = useState<PublishedFlow | null>(null);
  const [shareModalFlow, setShareModalFlow] = useState<PublishedFlow | null>(null);
  const [exportModalFlow, setExportModalFlow] = useState<PublishedFlow | null>(null);

  // Verificar conexão com Supabase ao carregar
  useEffect(() => {
    checkSupabaseConnection();
  }, []);

  // =============== HANDLERS SUPABASE ===============
  const checkSupabaseConnection = async () => {
    try {
      const result = await FlowService.testConnection();
      setSupabaseConnected(result.success);
      if (!result.success) {
        console.warn('Supabase não conectado:', result.error);
      }
    } catch (error) {
      console.error('Erro ao verificar conexão Supabase:', error);
      setSupabaseConnected(false);
    }
  };

  const handleLoadFromSupabase = async () => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    setLoadingFromSupabase(true);
    
    try {
      const result = await FlowService.loadFlows();
      
      if (result.success && result.flows) {
        const loadedFlows: PublishedFlow[] = result.flows.map(flow => ({
          id: flow.id,
          title: flow.title,
          description: flow.description,
          nodes: flow.nodes,
          edges: flow.edges,
          publishedAt: flow.publishedAt,
          tags: flow.tags,
          category: flow.category,
          isPublic: Boolean(flow.isPublic)
        }));

        if (onSyncWithSupabase) {
          onSyncWithSupabase(loadedFlows);
        }

        alert(`${loadedFlows.length} fluxo(s) carregado(s) do Supabase!`);
      } else {
        alert(`Erro ao carregar fluxos: ${result.error}`);
      }
    } catch (error) {
      console.error('Erro ao carregar fluxos:', error);
      alert('Erro inesperado ao carregar fluxos do Supabase');
    } finally {
      setLoadingFromSupabase(false);
    }
  };

  const handleSaveToSupabase = async (flow: PublishedFlow) => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    setSavingFlows(prev => new Set([...prev, flow.id]));
    
    try {
      const result = await FlowService.saveFlow(flow);
      
      if (result.success) {
        setSaveResults(prev => new Map([...prev, [flow.id, { 
          success: true, 
          message: 'Salvo com sucesso!' 
        }]]));
        
        setTimeout(() => {
          setSaveResults(prev => {
            const newMap = new Map(prev);
            newMap.delete(flow.id);
            return newMap;
          });
        }, 3000);
      } else {
        setSaveResults(prev => new Map([...prev, [flow.id, { 
          success: false, 
          message: result.error || 'Erro ao salvar' 
        }]]));
      }
    } catch (error) {
      console.error('Erro ao salvar fluxo:', error);
      setSaveResults(prev => new Map([...prev, [flow.id, { 
        success: false, 
        message: 'Erro inesperado ao salvar' 
      }]]));
    } finally {
      setSavingFlows(prev => {
        const newSet = new Set(prev);
        newSet.delete(flow.id);
        return newSet;
      });
    }
  };

  const handleSaveAllToSupabase = async () => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    if (publishedFlows.length === 0) {
      alert('Nenhum fluxo para salvar.');
      return;
    }

    const confirmSave = window.confirm(
      `Deseja salvar todos os ${publishedFlows.length} fluxo(s) no Supabase? Esta operação pode demorar alguns segundos.`
    );

    if (!confirmSave) return;

    const savePromises = publishedFlows.map(flow => handleSaveToSupabase(flow));
    
    try {
      await Promise.all(savePromises);
      alert('Todos os fluxos foram processados! Verifique os status individuais.');
    } catch (error) {
      console.error('Erro ao salvar fluxos em lote:', error);
      alert('Erro ao salvar alguns fluxos. Verifique os status individuais.');
    }
  };

  const handleDeleteFromSupabase = async (flowId: string) => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return;
    }

    if (window.confirm('Excluir do Supabase E localmente? Não pode ser desfeito.')) {
      try {
        const result = await FlowService.deleteFlow(flowId);
        if (result.success) {
          if (onDeleteFlow) onDeleteFlow(flowId);
          alert('Excluído com sucesso!');
        } else {
          alert(`Erro: ${result.error}`);
        }
      } catch (error) {
        alert('Erro inesperado');
      }
    }
  };

  // =============== HANDLERS DE AÇÕES ===============
  const handleViewFlow = useCallback((flow: PublishedFlow) => {
    setViewingFlow(flow);
  }, []);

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
        isPublic: false // Clones começam como privados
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


  const handleExportFlow = useCallback((flow: PublishedFlow) => {
    console.log('handleExportFlow called with flow:', flow.id, flow.title);
    setExportModalFlow(flow);
  }, []);

  const handleDeleteLocalFlow = useCallback((flowId: string) => {
    if (onDeleteFlow) {
      onDeleteFlow(flowId);
    }
  }, [onDeleteFlow]);

  // =============== HANDLERS DE MODAIS ===============
  const handleShareFlow = useCallback((flow: PublishedFlow) => {
    console.log('handleShareFlow called with flow:', flow.id, flow.title);
    
    try {
      if (!flow || !flow.id || !flow.title) {
        console.error('Flow data invalid:', flow);
        alert('Erro: Dados do fluxograma inválidos');
        return;
      }

      const safeFlow = {
        ...flow,
        isPublic: Boolean(flow.isPublic)
      };

      console.log('Setting shareModalFlow to:', safeFlow);
      setShareModalFlow(safeFlow);
    } catch (error) {
      console.error('Error in handleShareFlow:', error);
      alert('Erro ao abrir modal de compartilhamento');
    }
  }, []);


  const handleCloseShareModal = useCallback(() => {
    console.log('handleCloseShareModal called');
    setShareModalFlow(null);
  }, []);


  const handleCloseViewerModal = useCallback(() => {
    setViewingFlow(null);
  }, []);

  const handleCloseExportModal = useCallback(() => {
    setExportModalFlow(null);
  }, []);

  const handleToggleFlowPublic = useCallback((flowId: string, isPublic: boolean) => {
    console.log('handleToggleFlowPublic called:', { flowId, isPublic });
    
    try {
      if (!flowId || typeof isPublic !== 'boolean') {
        console.error('Invalid parameters:', { flowId, isPublic });
        return;
      }

      if (onUpdateFlowPublicStatus) {
        onUpdateFlowPublicStatus(flowId, isPublic);
      }
      
      setShareModalFlow(null);
      
      console.log('Flow public status updated successfully');
    } catch (error) {
      console.error('Error in handleToggleFlowPublic:', error);
      alert('Erro ao alterar status público do fluxograma');
    }
  }, [onUpdateFlowPublicStatus]);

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
                    onExport={handleExportFlow}
                    onShare={handleShareFlow}
                    onClone={handleCloneFlow}
                    onSaveToSupabase={handleSaveToSupabase}
                    onDeleteLocal={handleDeleteLocalFlow}
                    onDeleteSupabase={handleDeleteFromSupabase}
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

        {/* Modal de Exportação */}
        {exportModalFlow && (
          <ExportModal
            isOpen={true}
            flow={exportModalFlow}
            publishedFlows={publishedFlows}
            onClose={handleCloseExportModal}
          />
        )}

      </div>
    </>
  );
};

export default Publisher;