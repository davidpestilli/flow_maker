// Publisher.tsx - Scroll forçado com position absolute

import React, { useState, useEffect, useCallback } from 'react';
import type { Node, Edge } from "reactflow";
import InteractiveFlowViewer from '../components/InteractiveFlowViewer';
import { FlowService } from '../services/flowService';
import ShareFlowModal from '../components/ShareFlowModal';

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
  onDuplicateFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
}

const Publisher = ({ 
  publishedFlows, 
  onEditFlow, 
  onDuplicateFlow, 
  onDeleteFlow,
  onSyncWithSupabase,
  onUpdateFlowPublicStatus
}: PublisherProps) => {
  const [viewingFlow, setViewingFlow] = useState<PublishedFlow | null>(null);
  const [savingFlows, setSavingFlows] = useState<Set<string>>(new Set());
  const [loadingFromSupabase, setLoadingFromSupabase] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [showSupabasePanel, setShowSupabasePanel] = useState(false);
  const [saveResults, setSaveResults] = useState<Map<string, { success: boolean; message: string }>>(new Map());
  const [deleteMenuOpen, setDeleteMenuOpen] = useState<string | null>(null);
  const [shareModalFlow, setShareModalFlow] = useState<PublishedFlow | null>(null);
  
  // Verificar conexão com Supabase ao carregar o componente
  useEffect(() => {
    checkSupabaseConnection();
  }, []);

  // Função para verificar conexão com Supabase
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


// ✅ HANDLER CORRIGIDO - dentro do componente Publisher
const handleShareFlow = useCallback((flow: PublishedFlow) => {
  console.log('handleShareFlow called with flow:', flow.id, flow.title);
  
  try {
    // Validação dos dados antes de abrir modal
    if (!flow || !flow.id || !flow.title) {
      console.error('Flow data invalid:', flow);
      alert('Erro: Dados do fluxograma inválidos');
      return;
    }

    // Garantir que isPublic seja boolean
    const safeFlow = {
      ...flow,
      isPublic: Boolean(flow.isPublic) // Garantir boolean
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
  
  try {
    setShareModalFlow(null);
  } catch (error) {
    console.error('Error in handleCloseShareModal:', error);
  }
}, []);

const handleToggleFlowPublic = useCallback((flowId: string, isPublic: boolean) => {
  console.log('handleToggleFlowPublic called:', { flowId, isPublic });
  
  try {
    // Validação
    if (!flowId || typeof isPublic !== 'boolean') {
      console.error('Invalid parameters:', { flowId, isPublic });
      return;
    }

    if (onUpdateFlowPublicStatus) {
      onUpdateFlowPublicStatus(flowId, isPublic);
    }
    
    // Fechar modal após update
    setShareModalFlow(null);
    
    console.log('Flow public status updated successfully');
  } catch (error) {
    console.error('Error in handleToggleFlowPublic:', error);
    alert('Erro ao alterar status público do fluxograma');
  }
}, [onUpdateFlowPublicStatus]);

  // Função para salvar um fluxo individual no Supabase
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
        
        // Remover resultado após 3 segundos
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

  // Função para carregar fluxos do Supabase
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

  // Função para salvar todos os fluxos no Supabase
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

    // Salvar todos os fluxos em paralelo
    const savePromises = publishedFlows.map(flow => handleSaveToSupabase(flow));
    
    try {
      await Promise.all(savePromises);
      alert('Todos os fluxos foram processados! Verifique os status individuais.');
    } catch (error) {
      console.error('Erro ao salvar fluxos em lote:', error);
      alert('Erro ao salvar alguns fluxos. Verifique os status individuais.');
    }
  };

  // Função para excluir fluxo do Supabase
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
          setDeleteMenuOpen(null);
        } else {
          alert(`Erro: ${result.error}`);
        }
      } catch (error) {
        alert('Erro inesperado');
      }
    }
  };

  // Restante das funções originais
  const closeModal = () => {
    setViewingFlow(null);
  };

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && viewingFlow) {
        closeModal();
      }
    };

    if (viewingFlow) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [viewingFlow]);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getFlowIcon = (nodes: Node[]) => {
    if (nodes.length === 0) return "📄";
    
    const nodeTypes = nodes.map(node => node.data.label);
    if (nodeTypes.includes("circle")) return "🔵";
    if (nodeTypes.includes("triangle")) return "🔺";
    if (nodeTypes.includes("rectangle")) return "📋";
    return "🔷";
  };

  const handleEdit = (flowId: string) => {
    if (onEditFlow) {
      onEditFlow(flowId);
    }
  };

  const handleDuplicate = (flowId: string) => {
    if (onDuplicateFlow) {
      onDuplicateFlow(flowId);
    }
  };

  return (
      <>
        {/* ESTRATÉGIA ALTERNATIVA: Position absolute para forçar scroll */}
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
      {/* Container de conteúdo com padding adequado */}
      <div style={{ padding: '24px', paddingBottom: '48px' }}>
        <div style={{ maxWidth: '1152px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '2.5rem' }}>📤</div>
                <div>
                  <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Publisher</h1>
                  <p style={{ color: '#6b7280', margin: 0 }}>Seus fluxogramas publicados</p>
                </div>
              </div>
              
              {/* Botão do Painel Supabase */}
              <button
                onClick={() => setShowSupabasePanel(!showSupabasePanel)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  transition: 'colors 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: supabaseConnected === true ? '#dcfce7' : 
                                  supabaseConnected === false ? '#fecaca' : '#f3f4f6',
                  color: supabaseConnected === true ? '#166534' : 
                         supabaseConnected === false ? '#991b1b' : '#374151'
                }}
              >
                <span>💾</span>
                <span>Supabase</span>
                {supabaseConnected === true && <span style={{color: '#16a34a'}}>●</span>}
                {supabaseConnected === false && <span style={{color: '#dc2626'}}>●</span>}
              </button>
            </div>

            {/* Painel Supabase Expansível */}
            {showSupabasePanel && (
              <div style={{ 
                backgroundColor: 'white', 
                padding: '24px', 
                borderRadius: '8px', 
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
                border: '1px solid #d1d5db', 
                marginBottom: '24px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ 
                    fontSize: '1.125rem', 
                    fontWeight: '600', 
                    color: '#1f2937', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    margin: 0
                  }}>
                    <span>💾</span>
                    <span>Gerenciar Supabase</span>
                    <span style={{ 
                      width: '8px', 
                      height: '8px', 
                      borderRadius: '50%',
                      backgroundColor: supabaseConnected === true ? '#10b981' : 
                                       supabaseConnected === false ? '#ef4444' : '#6b7280'
                    }}></span>
                  </h3>
                  <button
                    onClick={() => setShowSupabasePanel(false)}
                    style={{
                      color: '#9ca3af',
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1.125rem'
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                  gap: '16px' 
                }}>
                  {/* Carregar do Supabase */}
                  <button
                    onClick={handleLoadFromSupabase}
                    disabled={!supabaseConnected || loadingFromSupabase}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid',
                      textAlign: 'center',
                      transition: 'colors 0.2s',
                      cursor: supabaseConnected ? 'pointer' : 'not-allowed',
                      backgroundColor: supabaseConnected ? '#dbeafe' : '#f9fafb',
                      borderColor: supabaseConnected ? '#93c5fd' : '#d1d5db',
                      color: supabaseConnected ? '#1e40af' : '#9ca3af'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📥</div>
                    <div style={{ fontWeight: '500' }}>
                      {loadingFromSupabase ? 'Carregando...' : 'Carregar Fluxos'}
                    </div>
                    <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
                      Importar do Supabase
                    </div>
                  </button>

                  {/* Salvar Todos */}
                  <button
                    onClick={handleSaveAllToSupabase}
                    disabled={!supabaseConnected || publishedFlows.length === 0}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid',
                      textAlign: 'center',
                      transition: 'colors 0.2s',
                      cursor: (supabaseConnected && publishedFlows.length > 0) ? 'pointer' : 'not-allowed',
                      backgroundColor: (supabaseConnected && publishedFlows.length > 0) ? '#dcfce7' : '#f9fafb',
                      borderColor: (supabaseConnected && publishedFlows.length > 0) ? '#86efac' : '#d1d5db',
                      color: (supabaseConnected && publishedFlows.length > 0) ? '#166534' : '#9ca3af'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💾</div>
                    <div style={{ fontWeight: '500' }}>Salvar Todos</div>
                    <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
                      {publishedFlows.length} fluxo(s)
                    </div>
                  </button>

                  {/* Status da Conexão */}
                  <button
                    onClick={checkSupabaseConnection}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid #d1d5db',
                      textAlign: 'center',
                      transition: 'colors 0.2s',
                      backgroundColor: '#f9fafb',
                      color: '#374151',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
                    <div style={{ fontWeight: '500' }}>Verificar Conexão</div>
                    <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
                      {supabaseConnected === true ? 'Conectado' : 
                       supabaseConnected === false ? 'Desconectado' : 'Verificando...'}
                    </div>
                  </button>
                </div>

                {!supabaseConnected && (
                  <div style={{ 
                    marginTop: '16px', 
                    padding: '12px', 
                    backgroundColor: '#fefce8', 
                    border: '1px solid #fde68a', 
                    borderRadius: '8px' 
                  }}>
                    <p style={{ color: '#92400e', fontSize: '0.875rem', margin: 0 }}>
                      <strong>⚠️ Supabase não conectado:</strong> Verifique se as variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão configuradas corretamente.
                    </p>
                  </div>
                )}
              </div>
            )}
            {/* Estatísticas */}
            <div style={{ 
              backgroundColor: 'white', 
              padding: '16px', 
              borderRadius: '8px', 
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
              border: '1px solid #e5e7eb' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>{publishedFlows.length}</div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Fluxogramas</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a' }}>
                      {publishedFlows.reduce((acc, flow) => acc + flow.nodes.length, 0)}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total de Nós</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#9333ea' }}>
                      {publishedFlows.reduce((acc, flow) => acc + flow.edges.length, 0)}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total de Conexões</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626' }}>
                      {publishedFlows.filter(flow => flow.isPublic).length}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Públicos</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Lista de Fluxogramas */}
          {publishedFlows.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📭</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
                Nenhum fluxograma publicado ainda
              </h3>
              <p style={{ color: '#6b7280', marginBottom: '24px' }}>
                Vá para a aba Creator, crie seu fluxograma e clique em "Publicar"
              </p>
              <div style={{ 
                backgroundColor: 'white', 
                padding: '24px', 
                borderRadius: '8px', 
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
                maxWidth: '400px', 
                margin: '0 auto' 
              }}>
                <h4 style={{ fontWeight: '600', color: '#1f2937', marginBottom: '12px' }}>Como publicar:</h4>
                <ol style={{ textAlign: 'left', fontSize: '0.875rem', color: '#6b7280', paddingLeft: '20px', margin: 0 }}>
                  <li style={{ marginBottom: '8px' }}>🎨 Vá para a aba <strong>Creator</strong></li>
                  <li style={{ marginBottom: '8px' }}>📝 Dê um nome ao seu fluxograma</li>
                  <li style={{ marginBottom: '8px' }}>✏️ Crie seus elementos e conexões</li>
                  <li>📤 Clique em <strong>"Publicar Fluxograma"</strong></li>
                </ol>
              </div>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
              gap: '24px' 
            }}>
              {publishedFlows.map((flow) => {
                const isSaving = savingFlows.has(flow.id);
                const saveResult = saveResults.get(flow.id);
                
                return (
                  <div 
                    key={flow.id} 
                    style={{
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      border: '1px solid #e5e7eb',
                      transition: 'box-shadow 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    <div style={{ padding: '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ fontSize: '1.875rem' }}>{getFlowIcon(flow.nodes)}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <h3 style={{ fontWeight: '600', color: '#1f2937', fontSize: '1.125rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {flow.title}
                              </h3>
                              {flow.isPublic && (
                                <span style={{
                                  backgroundColor: '#dcfce7',
                                  color: '#166534',
                                  fontSize: '0.75rem',
                                  fontWeight: '500',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  border: '1px solid #86efac'
                                }}>
                                  🔗 Público
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
                              Publicado em {formatDate(flow.publishedAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#dbeafe', borderRadius: '8px' }}>
                          <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#2563eb' }}>
                            {flow.nodes.length}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#3b82f6' }}>Nós</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#f3e8ff', borderRadius: '8px' }}>
                          <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#9333ea' }}>
                            {flow.edges.length}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#a855f7' }}>Conexões</div>
                        </div>
                      </div>

                      {/* Preview dos tipos de nós */}
                      <div style={{ marginBottom: '16px' }}>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '8px' }}>Elementos:</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {Array.from(new Set(flow.nodes.map(node => node.data.label))).map((type) => (
                            <span 
                              key={type}
                              style={{
                                padding: '2px 8px',
                                backgroundColor: '#f3f4f6',
                                color: '#6b7280',
                                fontSize: '0.75rem',
                                borderRadius: '9999px'
                              }}
                            >
                              {type}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Status de Salvamento no Supabase */}
                      {saveResult && (
                        <div style={{
                          marginBottom: '12px',
                          padding: '8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          textAlign: 'center',
                          backgroundColor: saveResult.success ? '#dcfce7' : '#fecaca',
                          color: saveResult.success ? '#166534' : '#991b1b',
                          border: `1px solid ${saveResult.success ? '#86efac' : '#fca5a5'}`
                        }}>
                          {saveResult.success ? '✅' : '❌'} {saveResult.message}
                        </div>
                      )}

                      {/* Ações Principais */}
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                          <button 
                            onClick={() => setViewingFlow(flow)}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              backgroundColor: '#3b82f6',
                              color: 'white',
                              borderRadius: '4px',
                              fontSize: '0.875rem',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
                          >
                            <span>👁️</span>
                            <span>Visualizar</span>
                          </button>
                          <button 
                            onClick={() => handleEdit(flow.id)}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              backgroundColor: '#16a34a',
                              color: 'white',
                              borderRadius: '4px',
                              fontSize: '0.875rem',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#15803d'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#16a34a'}
                          >
                            <span>✏️</span>
                            <span>Editar</span>
                          </button>
                        </div>
                        
                        {/* Ações Secundárias */}
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button 
                            onClick={() => handleDuplicate(flow.id)}
                            style={{
                              flex: 1,
                              padding: '4px 8px',
                              backgroundColor: '#f3f4f6',
                              color: '#374151',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                            title="Duplicar fluxograma"
                          >
                            <span>📋</span>
                            <span>Duplicar</span>
                          </button>

                          {/* NOVO: Botão Disponibilizar */}
                          <button 
                            onClick={() => handleShareFlow(flow)}
                            style={{
                              flex: 1,
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'background-color 0.2s',
                              backgroundColor: flow.isPublic ? '#dcfce7' : '#fef3c7',
                              color: flow.isPublic ? '#166534' : '#d97706'
                            }}
                            title={flow.isPublic ? 'Gerenciar compartilhamento' : 'Disponibilizar publicamente'}
                          >
                            <span>{flow.isPublic ? '🔗' : '📤'}</span>
                            <span>{flow.isPublic ? 'Público' : 'Disponibilizar'}</span>
                          </button>
                          
                          {/* Botão Salvar no Supabase */}
                          <button 
                            onClick={() => handleSaveToSupabase(flow)}
                            disabled={!supabaseConnected || isSaving}
                            style={{
                              flex: 1,
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              border: 'none',
                              cursor: supabaseConnected ? 'pointer' : 'not-allowed',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              transition: 'background-color 0.2s',
                              backgroundColor: supabaseConnected ? '#dbeafe' : '#f3f4f6',
                              color: supabaseConnected ? '#1e40af' : '#9ca3af'
                            }}
                            onMouseEnter={(e) => {
                              if (supabaseConnected) e.currentTarget.style.backgroundColor = '#bfdbfe';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = supabaseConnected ? '#dbeafe' : '#f3f4f6';
                            }}
                            title="Salvar no Supabase"
                          >
                            <span>{isSaving ? '⏳' : '💾'}</span>
                            <span>{isSaving ? 'Salvando...' : 'Salvar'}</span>
                          </button>
                          
                          <div style={{ flex: 1, position: 'relative', minWidth: '0' }}>
                            <button 
                              onClick={() => setDeleteMenuOpen(deleteMenuOpen === flow.id ? null : flow.id)}
                              style={{
                                width: '100%',
                                padding: '4px 4px',
                                backgroundColor: '#fecaca',
                                color: '#991b1b',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '2px',
                                overflow: 'hidden'
                              }}
                            >
                              <span style={{ fontSize: '0.7rem' }}>🗑️</span>
                              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Excluir</span>
                              <span style={{ fontSize: '0.6rem' }}>▼</span>
                            </button>
                            {deleteMenuOpen === flow.id && (
                              <div style={{
                                position: 'absolute',
                                top: '100%',
                                right: 0,
                                marginTop: '4px',
                                backgroundColor: 'white',
                                border: '1px solid #d1d5db',
                                borderRadius: '8px',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                zIndex: 10,
                                minWidth: '200px'
                              }}>
                                <button
                                  onClick={() => {
                                    if (onDeleteFlow) onDeleteFlow(flow.id);
                                    setDeleteMenuOpen(null);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '8px 16px',
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '0.875rem'
                                  }}
                                >
                                  🗂️ Excluir apenas localmente
                                </button>
                                <button
                                  onClick={() => handleDeleteFromSupabase(flow.id)}
                                  disabled={!supabaseConnected}
                                  style={{
                                    width: '100%',
                                    padding: '8px 16px',
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    textAlign: 'left',
                                    cursor: supabaseConnected ? 'pointer' : 'not-allowed',
                                    fontSize: '0.875rem',
                                    color: supabaseConnected ? '#dc2626' : '#9ca3af'
                                  }}
                                >
                                  💾🗑️ Excluir do Supabase
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* ID do fluxograma para referência */}
                      <div style={{ 
                        fontSize: '0.75rem', 
                        color: '#9ca3af', 
                        borderTop: '1px solid #e5e7eb', 
                        paddingTop: '8px' 
                      }}>
                        ID: {flow.id}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Funcionalidades disponíveis */}
          {publishedFlows.length > 0 && (
            <div style={{ 
              marginTop: '48px', 
              backgroundColor: 'white', 
              padding: '24px', 
              borderRadius: '8px', 
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
            }}>
              <h3 style={{ 
                fontWeight: '600', 
                color: '#1f2937', 
                marginBottom: '12px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                margin: 0
              }}>
                <span>🚀</span>
                <span>Funcionalidades disponíveis</span>
              </h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '16px', 
                fontSize: '0.875rem', 
                color: '#6b7280' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>✏️</span>
                  <span>Editar fluxogramas</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📋</span>
                  <span>Duplicar fluxogramas</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🗑️</span>
                  <span>Excluir fluxogramas</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>👁️</span>
                  <span>Visualização interativa</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>💾</span>
                  <span>Salvar no Supabase</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🔗</span>
                  <span>Compartilhamento público</span>
                </div>

              </div>
              
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
                <h4 style={{ fontWeight: '600', color: '#1f2937', marginBottom: '8px', fontSize: '0.875rem' }}>🔮 Em desenvolvimento:</h4>
                <div style={{
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                  gap: '16px', 
                  fontSize: '0.875rem', 
                  color: '#6b7280' 
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🖼️</span>
                    <span>Exportar como PNG/SVG</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📋</span>
                    <span>Exportar como PDF</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🔗</span>
                    <span>Compartilhar links</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🏷️</span>
                    <span>Tags e categorias</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal do Visualizador Interativo */}
      {viewingFlow && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50
          }}
          onClick={closeModal}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              width: '95vw',
              height: '90vh',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              borderBottom: '1px solid #e5e7eb',
              backgroundColor: '#f9fafb'
            }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                🎯 {viewingFlow.title} - Modo Interativo
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '0.75rem',
                  color: '#6b7280',
                  backgroundColor: '#f3f4f6',
                  padding: '2px 8px',
                  borderRadius: '4px'
                }}>
                  ESC para fechar
                </span>
                <button
                  onClick={closeModal}
                  style={{
                    color: '#9ca3af',
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    border: 'none',
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#6b7280';
                    e.currentTarget.style.backgroundColor = '#e5e7eb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#9ca3af';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  title="Fechar (ESC)"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div style={{ height: 'calc(90vh - 80px)', position: 'relative' }}>
              <InteractiveFlowViewer
                flow={viewingFlow}
                publishedFlows={publishedFlows}
                onClose={closeModal}
              />
              
              <button
                onClick={closeModal}
                style={{
                  position: 'absolute',
                  top: '16px',
                  left: '16px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  transition: 'background-color 0.2s',
                  zIndex: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
                title="Fechar visualizador (ESC)"
              >
                <span>✕</span>
                <span style={{ fontSize: '0.875rem' }}>Fechar</span>
              </button>
            </div>
          </div>
        </div>
      )}

        {/* NOVO: Modal de Compartilhamento */}
{shareModalFlow && (
  <ShareFlowModal
    key={shareModalFlow.id} // ✅ IMPORTANTE: key para forçar re-render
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