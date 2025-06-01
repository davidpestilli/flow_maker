import React from 'react';
import type { Node, Edge } from 'reactflow';

interface CustomTemplateSystemProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  // NOVO: Props do estado global
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
}

const CustomTemplateSystem = ({
  selectedNode,
  selectedEdge,
  selectedNodes = [],
  selectedEdges = [],
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate
}: CustomTemplateSystemProps) => {

  // Verificar se há template disponível
  const hasNodeTemplate = globalTemplate && globalTemplate.type === 'node';
  const hasEdgeTemplate = globalTemplate && globalTemplate.type === 'edge';

  // Verificar se pode aplicar template de nó
  const canApplyNodeTemplate = hasNodeTemplate && (selectedNode || selectedNodes.length > 0);
  
  // Verificar se pode aplicar template de edge
  const canApplyEdgeTemplate = hasEdgeTemplate && (selectedEdge || selectedEdges.length > 0);

  return (
    <div className="border rounded-lg p-3 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-gray-700">
          🎨 Template Personalizado
        </label>
        {(hasNodeTemplate || hasEdgeTemplate) && (
          <button
            onClick={onClearTemplate}
            className="text-xs text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-1 rounded"
            title="Limpar template"
          >
            ✕
          </button>
        )}
      </div>

      {/* Seção de Nós */}
      {(selectedNode || selectedNodes.length > 0) && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={onCopyNodeTemplate}
              disabled={!selectedNode}
              className="flex-1 px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              title={selectedNode ? "Copiar estilo deste nó" : "Selecione um nó para copiar"}
            >
              📋 Copiar Nó
            </button>
            
            {canApplyNodeTemplate && (
              <button
                onClick={onApplyNodeTemplate}
                className="flex-1 px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors animate-pulse"
                title={selectedNodes.length > 1 ? 
                  `Aplicar template em ${selectedNodes.length} nós` : 
                  "Aplicar template no nó selecionado"}
              >
                ✨ Apply {selectedNodes.length > 1 ? `(${selectedNodes.length})` : ''}
              </button>
            )}
          </div>
          
          {hasNodeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <div className="flex items-center justify-between">
                <span>📄 Template de Nó Copiado</span>
                <div 
                  className="w-4 h-4 border rounded" 
                  style={{ 
                    backgroundColor: globalTemplate.data.backgroundColor,
                    borderColor: globalTemplate.data.borderColor 
                  }}
                />
              </div>
              {canApplyNodeTemplate && (
                <div className="mt-1 text-green-600 font-medium">
                  ✓ Pronto para aplicar
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Seção de Edges */}
      {(selectedEdge || selectedEdges.length > 0) && (
        <div>
          <div className="flex gap-2 mb-2">
            <button
              onClick={onCopyEdgeTemplate}
              disabled={!selectedEdge}
              className="flex-1 px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              title={selectedEdge ? "Copiar estilo desta conexão" : "Selecione uma conexão para copiar"}
            >
              📋 Copiar Conexão
            </button>
            
            {canApplyEdgeTemplate && (
              <button
                onClick={onApplyEdgeTemplate}
                className="flex-1 px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors animate-pulse"
                title={selectedEdges.length > 1 ? 
                  `Aplicar template em ${selectedEdges.length} conexões` : 
                  "Aplicar template na conexão selecionada"}
              >
                ✨ Apply {selectedEdges.length > 1 ? `(${selectedEdges.length})` : ''}
              </button>
            )}
          </div>
          
          {hasEdgeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <div className="flex items-center justify-between">
                <span>🔗 Template de Conexão Copiado</span>
                <div 
                  className="w-8 h-1 rounded" 
                  style={{ 
                    backgroundColor: globalTemplate.data.color,
                    opacity: globalTemplate.data.opacity 
                  }}
                />
              </div>
              {canApplyEdgeTemplate && (
                <div className="mt-1 text-green-600 font-medium">
                  ✓ Pronto para aplicar
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Feedback de sucesso */}
      {showTemplateSuccess && (
        <div className="mt-2 p-2 bg-green-100 border border-green-300 rounded text-xs text-green-800 text-center animate-fade-in">
          ✅ Template aplicado com sucesso!
        </div>
      )}

      {/* Instruções quando não há elementos selecionados */}
      {!selectedNode && !selectedEdge && selectedNodes.length === 0 && selectedEdges.length === 0 && (
        <div className="text-xs text-gray-500 text-center py-2">
          Selecione um elemento para usar templates
        </div>
      )}
    </div>
  );
};

export default CustomTemplateSystem;