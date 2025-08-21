import React, { useState } from 'react';
import type { Node, Edge } from 'reactflow';
import { ModernContentEditor } from './ModernContentEditor';

interface CustomContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

interface InteractionsTabProps {
  selectedNode: Node | null;
  nodeData: any;
  updateNodeData: (updates: any) => void;
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
}

const InteractionsTab: React.FC<InteractionsTabProps> = ({
  selectedNode,
  nodeData,
  updateNodeData,
  publishedFlows = []
}) => {
  const [showContentEditor, setShowContentEditor] = useState(false);
  
  if (!selectedNode) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 text-4xl mb-4">🎯</div>
        <p className="text-sm text-gray-500 mb-2">
          Selecione um nó para configurar interações
        </p>
        <p className="text-xs text-gray-400">
          Defina o que acontece quando o nó for clicado na versão publicada
        </p>
      </div>
    );
  }

  // Dados atuais do nó
  const isInteractive = nodeData.isInteractive || false;
  const actionType = nodeData.actionType || 'none';
  const linkedFlowId = nodeData.linkedFlowId || '';
  const customContent = nodeData.customContent || {};

  // Atualizar dados do nó
  const updateNodeDataLocal = (updates: any) => {
    updateNodeData(updates); // Corrigido: só passa updates
  };

  // Toggle para permitir clique
  const handleToggleInteractive = (enabled: boolean) => {
    updateNodeDataLocal({ 
      isInteractive: enabled,
      actionType: enabled ? actionType : 'none'
    });
  };

  // Mudança do tipo de ação
  const handleActionTypeChange = (type: string) => {
    const updates: any = { actionType: type };
    
    // Limpar dados específicos quando mudar o tipo
    if (type !== 'subflow') {
      updates.linkedFlowId = '';
    }
    if (type !== 'custom') {
      updates.customContent = {};
    }
    
    updateNodeDataLocal(updates);
  };

  // Vinculação com sub-fluxo
  const handleFlowSelection = (flowId: string) => {
    updateNodeDataLocal({ linkedFlowId: flowId });
  };

  // Salvar conteúdo personalizado
  const handleSaveCustomContent = (content: CustomContent) => {
    updateNodeDataLocal({ customContent: content });
    setShowContentEditor(false);
  };

  // Indicador visual se tem conteúdo configurado
  const hasCustomContent = customContent.text || customContent.imageUrl || customContent.videoUrl;
  const linkedFlow = publishedFlows.find(flow => flow.id === linkedFlowId);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="border-b pb-2">
        <h3 className="font-semibold text-gray-800 flex items-center space-x-2">
          <span>🎯</span>
          <span>Interações do Nó</span>
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Configure o que acontece quando este nó for clicado na versão publicada
        </p>
      </div>

      {/* Toggle Principal */}
      <div className="bg-gray-50 p-3 rounded-lg">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isInteractive}
            onChange={(e) => handleToggleInteractive(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
          <div>
            <span className="text-sm font-medium text-gray-700">
              Permitir clique quando publicado
            </span>
            <p className="text-xs text-gray-500">
              {isInteractive ? 
                'Este nó será clicável na versão publicada' : 
                'Este nó será apenas visual na versão publicada'
              }
            </p>
          </div>
        </label>
      </div>

      {/* Configurações de Ação - só aparecem se toggle estiver ativo */}
      {isInteractive && (
        <div className="space-y-4">
          {/* Tipo de Ação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Ação
            </label>
            <select
              value={actionType}
              onChange={(e) => handleActionTypeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">Nenhuma ação</option>
              <option value="subflow">Abrir sub-fluxograma</option>
              <option value="custom">Abrir conteúdo personalizado</option>
            </select>
          </div>

          {/* Sub-fluxograma */}
          {actionType === 'subflow' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fluxograma para Exibir
              </label>
              {publishedFlows.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                  <p className="text-sm text-yellow-800">
                    📝 Nenhum fluxograma publicado ainda.
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Publique outros fluxogramas para poder vinculá-los aqui.
                  </p>
                </div>
              ) : (
                <>
                  <select
                    value={linkedFlowId}
                    onChange={(e) => handleFlowSelection(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione um fluxograma...</option>
                    {publishedFlows.map((flow) => (
                      <option key={flow.id} value={flow.id}>
                        {flow.title}
                      </option>
                    ))}
                  </select>
                  
                  {/* Preview do fluxo selecionado */}
                  {linkedFlow && (
                    <div className="mt-2 bg-blue-50 border border-blue-200 rounded-md p-3">
                      <p className="text-sm text-blue-800 font-medium">
                        ✅ Vinculado: {linkedFlow.title}
                      </p>
                      <p className="text-xs text-blue-600">
                        {linkedFlow.nodes.length} nós • {linkedFlow.edges.length} conexões
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Conteúdo Personalizado */}
          {actionType === 'custom' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conteúdo Personalizado
              </label>
              
              <button
                onClick={() => setShowContentEditor(true)}
                className={`w-full px-4 py-3 border border-dashed rounded-lg text-sm transition-colors ${
                  hasCustomContent 
                    ? 'border-green-300 bg-green-50 text-green-700' 
                    : 'border-gray-300 bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>{hasCustomContent ? '📝' : '➕'}</span>
                  <span>
                    {hasCustomContent ? 'Editar Conteúdo' : 'Adicionar Conteúdo'}
                  </span>
                  {hasCustomContent && <span className="text-green-600">✅</span>}
                </div>
              </button>

              {/* Preview do conteúdo */}
              {hasCustomContent && (
                <div className="mt-2 bg-green-50 border border-green-200 rounded-md p-3">
                  <p className="text-sm text-green-800 font-medium mb-1">
                    Conteúdo configurado:
                  </p>
                  <div className="text-xs text-green-600 space-y-1">
                    {customContent.text && (
                      <div>📝 Texto: {customContent.text.slice(0, 50)}{customContent.text.length > 50 ? '...' : ''}</div>
                    )}
                    {customContent.imageUrl && (
                      <div>🖼️ Imagem: {customContent.imageUrl}</div>
                    )}
                    {customContent.videoUrl && (
                      <div>🎥 Vídeo: {customContent.videoUrl}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Informações Adicionais */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
        <h4 className="text-sm font-medium text-blue-800 mb-2">
          💡 Como funciona:
        </h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Nós interativos terão um indicador visual quando publicados</li>
          <li>• O conteúdo só carrega quando o usuário clicar no nó</li>
          <li>• Sub-fluxogramas sempre mostram a versão mais atual</li>
          <li>• Use ESC ou X para fechar modais na versão publicada</li>
        </ul>
      </div>

      {/* Modal do Editor de Conteúdo */}
      {showContentEditor && (
        <ModernContentEditor
          initialContent={customContent}
          onSave={handleSaveCustomContent}
          onCancel={() => setShowContentEditor(false)}
        />
      )}

      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
        💡 <strong>Dica:</strong> As configurações de interação permitem criar fluxogramas mais dinâmicos e informativos.
      </div>
    </div>
  );
};

export default InteractionsTab;