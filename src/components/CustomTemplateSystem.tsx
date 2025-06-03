import type { Node, Edge } from "reactflow";


interface CustomTemplateSystemProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;  // Removido parâmetro templateData
  onCopyEdgeTemplate: () => void;  // Removido parâmetro templateData
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  currentNodeData?: any;
  currentEdgeData?: any;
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
  onClearTemplate,
  currentNodeData,
  currentEdgeData,
}: CustomTemplateSystemProps) => {
  

const handleCopyNodeTemplate = () => {
  if (selectedNode && currentNodeData) {
    console.log('Copying node template with CURRENT sidebar data:', currentNodeData);
    onCopyNodeTemplate(); // Não passa mais templateData
  }
};

const handleCopyEdgeTemplate = () => {
  if (selectedEdge && currentEdgeData) {
    console.log('Copying edge template with CURRENT sidebar data:', currentEdgeData);
    onCopyEdgeTemplate(); // Não passa mais templateData
  }
};

  const hasNodeTemplate = globalTemplate && globalTemplate.type === 'node';
  const hasEdgeTemplate = globalTemplate && globalTemplate.type === 'edge';

  return (
    <div className="border rounded-lg p-3 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-700">
          🎭 Templates Personalizados
        </h4>
        {(hasNodeTemplate || hasEdgeTemplate) && (
          <button
            onClick={onClearTemplate}
            className="text-xs text-red-600 hover:text-red-800 underline"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Seção para Nós */}
      {selectedNode && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={handleCopyNodeTemplate}
              className="flex-1 px-3 py-2 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              📋 Copiar Estilo do Nó
            </button>
            
            {hasNodeTemplate && (
              <button
                onClick={onApplyNodeTemplate}
                className="flex-1 px-3 py-2 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                🎨 Aplicar Template
              </button>
            )}
          </div>
          
          {hasNodeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <strong>Template de Nó:</strong> 
              <span className="ml-1">
                Texto: "{globalTemplate.data.text || 'vazio'}", 
                Cor: {globalTemplate.data.backgroundColor}, 
                Fonte: {globalTemplate.data.fontSize}px
              </span>
            </div>
          )}
        </div>
      )}

      {/* Seção para Edges */}
      {selectedEdge && !selectedNode && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={handleCopyEdgeTemplate}
              className="flex-1 px-3 py-2 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
            >
              📋 Copiar Estilo da Conexão
            </button>
            
            {hasEdgeTemplate && (
              <button
                onClick={onApplyEdgeTemplate}
                className="flex-1 px-3 py-2 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                🎨 Aplicar Template
              </button>
            )}
          </div>
          
          {hasEdgeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <strong>Template de Conexão:</strong> 
              <span className="ml-1">
                Cor: {globalTemplate.data.color}, 
                Largura: {globalTemplate.data.width}px, 
                Tipo: {globalTemplate.data.type}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Seleção Múltipla */}
      {selectedNodes.length > 1 && (
        <div className="mb-2">
          <button
            onClick={() => {
              if (hasNodeTemplate) {
                onApplyNodeTemplate();
              }
            }}
            disabled={!hasNodeTemplate}
            className={`w-full px-3 py-2 text-xs rounded transition-colors ${
              hasNodeTemplate
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            🎨 Aplicar Template a {selectedNodes.length} Nós
          </button>
        </div>
      )}

      {selectedEdges.length > 1 && (
        <div className="mb-2">
          <button
            onClick={() => {
              if (hasEdgeTemplate) {
                onApplyEdgeTemplate();
              }
            }}
            disabled={!hasEdgeTemplate}
            className={`w-full px-3 py-2 text-xs rounded transition-colors ${
              hasEdgeTemplate
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            🎨 Aplicar Template a {selectedEdges.length} Conexões
          </button>
        </div>
      )}

      {/* Feedback visual */}
      {showTemplateSuccess && (
        <div className="text-xs text-green-600 bg-green-50 p-2 rounded border border-green-200 animate-pulse">
          ✅ Template aplicado com sucesso!
        </div>
      )}

      {/* Instruções */}
      <div className="text-xs text-gray-500 mt-2">
        💡 <strong>Como usar:</strong> 
        {selectedNode && " Personalize este nó, clique em 'Copiar Estilo', depois aplique em outros nós."}
        {selectedEdge && !selectedNode && " Personalize esta conexão, clique em 'Copiar Estilo', depois aplique em outras conexões."}
        {!selectedNode && !selectedEdge && " Selecione um elemento para usar templates."}
      </div>
    </div>
  );
};

export default CustomTemplateSystem;