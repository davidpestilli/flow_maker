// Publisher.tsx - Atualizado com funcionalidades Supabase

import React, { useState, useEffect } from 'react';
import type { Node, Edge } from "reactflow";
import InteractiveFlowViewer from '../components/InteractiveFlowViewer';
import { FlowService } from '../services/flowService';
import type { FlowData } from '../services/flowService';

interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
}

interface PublisherProps {
  publishedFlows: PublishedFlow[];
  onEditFlow?: (flowId: string) => void;
  onDuplicateFlow?: (flowId: string) => void;
  onDeleteFlow?: (flowId: string) => void;
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
}

const Publisher = ({ 
  publishedFlows, 
  onEditFlow, 
  onDuplicateFlow, 
  onDeleteFlow,
  onSyncWithSupabase
}: PublisherProps) => {
  const [viewingFlow, setViewingFlow] = useState<PublishedFlow | null>(null);
  const [savingFlows, setSavingFlows] = useState<Set<string>>(new Set());
  const [loadingFromSupabase, setLoadingFromSupabase] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [showSupabasePanel, setShowSupabasePanel] = useState(false);
  const [saveResults, setSaveResults] = useState<Map<string, { success: boolean; message: string }>>(new Map());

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
          category: flow.category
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
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    const confirmDelete = window.confirm(
      'Deseja excluir este fluxo do Supabase? Esta ação não pode ser desfeita.'
    );

    if (!confirmDelete) return;

    try {
      const result = await FlowService.deleteFlow(flowId);
      
      if (result.success) {
        alert('Fluxo excluído do Supabase com sucesso!');
        // Também excluir localmente se desejado
        if (onDeleteFlow) {
          onDeleteFlow(flowId);
        }
      } else {
        alert(`Erro ao excluir fluxo: ${result.error}`);
      }
    } catch (error) {
      console.error('Erro ao excluir fluxo:', error);
      alert('Erro inesperado ao excluir fluxo do Supabase');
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

  const handleDelete = (flowId: string) => {
    if (onDeleteFlow) {
      onDeleteFlow(flowId);
    }
  };

  return (
    <div className="h-full bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="text-4xl">📤</div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Publisher</h1>
                <p className="text-gray-600">Seus fluxogramas publicados</p>
              </div>
            </div>
            
            {/* Botão do Painel Supabase */}
            <button
              onClick={() => setShowSupabasePanel(!showSupabasePanel)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                supabaseConnected === true 
                  ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                  : supabaseConnected === false 
                  ? 'bg-red-100 text-red-800 hover:bg-red-200'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              <span>💾</span>
              <span>Supabase</span>
              {supabaseConnected === true && <span className="text-green-600">●</span>}
              {supabaseConnected === false && <span className="text-red-600">●</span>}
            </button>
          </div>

          {/* Painel Supabase Expansível */}
          {showSupabasePanel && (
            <div className="bg-white p-6 rounded-lg shadow-md border mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
                  <span>💾</span>
                  <span>Gerenciar Supabase</span>
                  <span className={`w-2 h-2 rounded-full ${
                    supabaseConnected === true ? 'bg-green-500' : 
                    supabaseConnected === false ? 'bg-red-500' : 'bg-gray-500'
                  }`}></span>
                </h3>
                <button
                  onClick={() => setShowSupabasePanel(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Carregar do Supabase */}
                <button
                  onClick={handleLoadFromSupabase}
                  disabled={!supabaseConnected || loadingFromSupabase}
                  className={`p-4 rounded-lg border text-center transition-colors ${
                    supabaseConnected 
                      ? 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100' 
                      : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <div className="text-2xl mb-2">📥</div>
                  <div className="font-medium">
                    {loadingFromSupabase ? 'Carregando...' : 'Carregar Fluxos'}
                  </div>
                  <div className="text-sm opacity-75">
                    Importar do Supabase
                  </div>
                </button>

                {/* Salvar Todos */}
                <button
                  onClick={handleSaveAllToSupabase}
                  disabled={!supabaseConnected || publishedFlows.length === 0}
                  className={`p-4 rounded-lg border text-center transition-colors ${
                    supabaseConnected && publishedFlows.length > 0
                      ? 'bg-green-50 border-green-200 text-green-800 hover:bg-green-100' 
                      : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <div className="text-2xl mb-2">💾</div>
                  <div className="font-medium">Salvar Todos</div>
                  <div className="text-sm opacity-75">
                    {publishedFlows.length} fluxo(s)
                  </div>
                </button>

                {/* Status da Conexão */}
                <button
                  onClick={checkSupabaseConnection}
                  className="p-4 rounded-lg border text-center transition-colors bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                >
                  <div className="text-2xl mb-2">🔍</div>
                  <div className="font-medium">Verificar Conexão</div>
                  <div className="text-sm opacity-75">
                    {supabaseConnected === true ? 'Conectado' : 
                     supabaseConnected === false ? 'Desconectado' : 'Verificando...'}
                  </div>
                </button>
              </div>

              {!supabaseConnected && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">
                    <strong>⚠️ Supabase não conectado:</strong> Verifique se as variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão configuradas corretamente.
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Estatísticas */}
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{publishedFlows.length}</div>
                  <div className="text-sm text-gray-500">Fluxogramas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {publishedFlows.reduce((acc, flow) => acc + flow.nodes.length, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total de Nós</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {publishedFlows.reduce((acc, flow) => acc + flow.edges.length, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total de Conexões</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Fluxogramas */}
        {publishedFlows.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Nenhum fluxograma publicado ainda
            </h3>
            <p className="text-gray-600 mb-6">
              Vá para a aba Creator, crie seu fluxograma e clique em "Publicar"
            </p>
            <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
              <h4 className="font-semibold text-gray-800 mb-3">Como publicar:</h4>
              <ol className="text-left text-sm text-gray-600 space-y-2">
                <li>1. 🎨 Vá para a aba <strong>Creator</strong></li>
                <li>2. 📝 Dê um nome ao seu fluxograma</li>
                <li>3. ✏️ Crie seus elementos e conexões</li>
                <li>4. 📤 Clique em <strong>"Publicar Fluxograma"</strong></li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedFlows.map((flow) => {
              const isSaving = savingFlows.has(flow.id);
              const saveResult = saveResults.get(flow.id);
              
              return (
                <div 
                  key={flow.id} 
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-3xl">{getFlowIcon(flow.nodes)}</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800 text-lg mb-1">
                            {flow.title}
                          </h3>
                          <p className="text-xs text-gray-500">
                            Publicado em {formatDate(flow.publishedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg font-semibold text-blue-600">
                          {flow.nodes.length}
                        </div>
                        <div className="text-xs text-blue-500">Nós</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-lg font-semibold text-purple-600">
                          {flow.edges.length}
                        </div>
                        <div className="text-xs text-purple-500">Conexões</div>
                      </div>
                    </div>

                    {/* Preview dos tipos de nós */}
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-2">Elementos:</p>
                      <div className="flex flex-wrap gap-1">
                        {Array.from(new Set(flow.nodes.map(node => node.data.label))).map((type) => (
                          <span 
                            key={type}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                          >
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Status de Salvamento no Supabase */}
                    {saveResult && (
                      <div className={`mb-3 p-2 rounded text-xs text-center ${
                        saveResult.success 
                          ? 'bg-green-50 text-green-800 border border-green-200' 
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}>
                        {saveResult.success ? '✅' : '❌'} {saveResult.message}
                      </div>
                    )}

                    {/* Ações Principais */}
                    <div className="space-y-2 mb-4">
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => setViewingFlow(flow)}
                          className="flex-1 px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors flex items-center justify-center space-x-1"
                        >
                          <span>👁️</span>
                          <span>Visualizar</span>
                        </button>
                        <button 
                          onClick={() => handleEdit(flow.id)}
                          className="flex-1 px-3 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors flex items-center justify-center space-x-1"
                        >
                          <span>✏️</span>
                          <span>Editar</span>
                        </button>
                      </div>
                      
                      {/* Ações Secundárias */}
                      <div className="flex space-x-1">
                        <button 
                          onClick={() => handleDuplicate(flow.id)}
                          className="flex-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 transition-colors flex items-center justify-center space-x-1"
                          title="Duplicar fluxograma"
                        >
                          <span>📋</span>
                          <span>Duplicar</span>
                        </button>
                        
                        {/* Botão Salvar no Supabase */}
                        <button 
                          onClick={() => handleSaveToSupabase(flow)}
                          disabled={!supabaseConnected || isSaving}
                          className={`flex-1 px-2 py-1 rounded text-xs transition-colors flex items-center justify-center space-x-1 ${
                            supabaseConnected 
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                          title="Salvar no Supabase"
                        >
                          <span>{isSaving ? '⏳' : '💾'}</span>
                          <span>{isSaving ? 'Salvando...' : 'Salvar'}</span>
                        </button>
                        
                        <button 
                          onClick={() => handleDelete(flow.id)}
                          className="flex-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200 transition-colors flex items-center justify-center space-x-1"
                          title="Excluir fluxograma"
                        >
                          <span>🗑️</span>
                          <span>Excluir</span>
                        </button>
                      </div>
                    </div>

                    {/* ID do fluxograma para referência */}
                    <div className="text-xs text-gray-400 border-t pt-2">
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
          <div className="mt-12 bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center space-x-2">
              <span>🚀</span>
              <span>Funcionalidades disponíveis</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <span>✏️</span>
                <span>Editar fluxogramas</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📋</span>
                <span>Duplicar fluxogramas</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>🗑️</span>
                <span>Excluir fluxogramas</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>👁️</span>
                <span>Visualização interativa</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>💾</span>
                <span>Salvar no Supabase</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <h4 className="font-semibold text-gray-800 mb-2 text-sm">🔮 Em desenvolvimento:</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <span>🖼️</span>
                  <span>Exportar como PNG/SVG</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>📋</span>
                  <span>Exportar como PDF</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🔗</span>
                  <span>Compartilhar links</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>🏷️</span>
                  <span>Tags e categorias</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal do Visualizador Interativo */}
      {viewingFlow && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-[95vw] h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-800">
                🎯 {viewingFlow.title} - Modo Interativo
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  ESC para fechar
                </span>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
                  title="Fechar (ESC)"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="h-[calc(90vh-80px)] relative">
              <InteractiveFlowViewer
                flow={viewingFlow}
                publishedFlows={publishedFlows}
                onClose={closeModal}
              />
              
              <button
                onClick={closeModal}
                className="absolute top-4 left-4 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg shadow-lg transition-colors z-10 flex items-center space-x-2"
                title="Fechar visualizador (ESC)"
              >
                <span>✕</span>
                <span className="text-sm">Fechar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Publisher;