import React, { useState, useCallback } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import type { Node, Edge } from 'reactflow';
import CustomNode from '../components/CustomNode';
import 'reactflow/dist/style.css';

interface InteractiveFlowViewerProps {
  flow: {
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
  }>;
  onClose: () => void;
  // NOVA PROP:
  isSubFlow?: boolean;
}

interface ModalContent {
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

// Componente de Modal para exibir conteúdo
const ContentModal = ({ 
  content, 
  onClose 
}: { 
  content: ModalContent; 
  onClose: () => void; 
}) => {
  const hasContent = content.text || content.imageUrl || content.videoUrl;
  
  if (!hasContent) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">
            📋 Informações do Nó
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-6">
            {/* Texto */}
            {content.text && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">📝</span>
                  Descrição
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {content.text}
                  </p>
                </div>
              </div>
            )}

            {/* Imagem */}
            {content.imageUrl && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">🖼️</span>
                  Imagem
                </h4>
                <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                  <img
                    src={content.imageUrl}
                    alt="Conteúdo do nó"
                    className="max-w-full h-auto rounded shadow-sm mx-auto"
                    style={{ maxHeight: '400px' }}
                  />
                </div>
              </div>
            )}

            {/* Vídeo */}
            {content.videoUrl && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <span className="mr-2">🎥</span>
                  Vídeo
                </h4>
                <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                  {content.videoUrl.includes('youtube.com') || content.videoUrl.includes('youtu.be') ? (
                    <div className="aspect-video">
                      <iframe
                        src={content.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                        className="w-full h-full rounded"
                        frameBorder="0"
                        allowFullScreen
                      />
                    </div>
                  ) : content.videoUrl.includes('vimeo.com') ? (
                    <div className="aspect-video">
                      <iframe
                        src={content.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/')}
                        className="w-full h-full rounded"
                        frameBorder="0"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video
                      src={content.videoUrl}
                      controls
                      className="w-full rounded shadow-sm"
                      style={{ maxHeight: '400px' }}
                    >
                      Seu navegador não suporta o elemento de vídeo.
                    </video>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente de Modal para sub-fluxograma
const SubFlowModal = ({ 
  subFlow, 
  publishedFlows,
  onClose 
}: { 
  subFlow: any; 
  publishedFlows: any[];
  onClose: () => void; 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl w-[95vw] h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800">
            🔗 {subFlow.title}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Sub-fluxograma */}
        <div className="h-[calc(90vh-80px)] relative">
          <InteractiveFlowViewer
            flow={subFlow}
            publishedFlows={publishedFlows}
            onClose={() => {}} // Não fecha o modal principal
            isSubFlow={true} // NOVA PROP
          />
        </div>
      </div>
    </div>
  );
};

// Componente principal do visualizador
const InteractiveFlowViewerContent = ({ flow, publishedFlows, onClose, isSubFlow = false }: InteractiveFlowViewerProps) => {
  const [showContentModal, setShowContentModal] = useState(false);
  const [showSubFlowModal, setShowSubFlowModal] = useState(false);
  const [modalContent, setModalContent] = useState<ModalContent>({});
  const [selectedSubFlow, setSelectedSubFlow] = useState<any>(null);

  // Preparar nós com indicadores visuais para interatividade
  const interactiveNodes = flow.nodes.map(node => {
    const isInteractive = node.data.isInteractive && node.data.actionType !== 'none';
    
    return {
      ...node,
      data: {
        ...node.data,
        // Não modificar o texto do nó - mantém original
        text: node.data.text || node.data.label,
        // Adicionar flag para renderização especial no modo interativo
        _isInteractiveMode: true,
        _isClickable: isInteractive
      }
    };
  });

  const [nodes, setNodes] = useNodesState(interactiveNodes);
  const [edges, setEdges] = useEdgesState(flow.edges);

  // Handler para cliques em nós
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();
    
    const nodeData = node.data;
    console.log('InteractiveFlowViewer: Node clicked:', node.id, 'Data:', nodeData); // Debug
    
    // Verificar se o nó é interativo
    if (!nodeData.isInteractive || nodeData.actionType === 'none') {
      console.log('InteractiveFlowViewer: Node is not interactive'); // Debug
      return; // Nó não é clicável
    }

    console.log('InteractiveFlowViewer: Node is interactive, action type:', nodeData.actionType); // Debug

    if (nodeData.actionType === 'custom') {
      // Mostrar conteúdo personalizado
      const content = nodeData.customContent || {};
      console.log('InteractiveFlowViewer: Opening custom content:', content); // Debug
      setModalContent(content);
      setShowContentModal(true);
    } else if (nodeData.actionType === 'subflow') {
      // Mostrar sub-fluxograma
      const linkedFlow = publishedFlows.find(f => f.id === nodeData.linkedFlowId);
      console.log('InteractiveFlowViewer: Looking for linked flow:', nodeData.linkedFlowId, 'Found:', linkedFlow); // Debug
      if (linkedFlow) {
        setSelectedSubFlow(linkedFlow);
        setShowSubFlowModal(true);
      } else {
        console.log('InteractiveFlowViewer: Linked flow not found in published flows:', publishedFlows); // Debug
      }
    }
  }, [publishedFlows]);

  // Definir nodeTypes
  const nodeTypes = {
    custom: CustomNode,
  };

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={true}
        panOnScroll={true}
        fitView
        style={{ width: '100%', height: '100%' }}
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={12} 
          size={1} 
          color="#e5e7eb"
        />
        <Controls 
          showInteractive={false}
        />
        <MiniMap 
          nodeColor={(node) => {
            if (node.data.backgroundColor) {
              return node.data.backgroundColor;
            }
            return '#6b7280';
          }}
          nodeStrokeWidth={3}
          maskColor="rgb(240, 240, 240, 0.6)"
        />
      </ReactFlow>

      {/* Instruções de uso */}
      <div className="absolute top-1 right-1 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
        <h3 className="font-semibold text-sm mb-2 text-gray-800">🎯 Modo Interativo</h3>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• <strong>📍 Nós com pontos</strong> são clicáveis</li>
          <li>• <strong>Clique</strong> para ver conteúdo adicional</li>
          <li>• <strong>Use o scroll</strong> para navegar</li>
          <li>• <strong>ESC ou X</strong> para fechar modais</li>
        </ul>
      </div>

{/* Instruções de uso para sub-fluxograma */}
      {isSubFlow && (
        <div className="absolute top-36 right-1 bg-white p-3 rounded-lg shadow-md border max-w-xs z-10">
          <h3 className="font-semibold text-sm mb-2 text-gray-800">🔗 Sub-fluxograma</h3>
        </div>
      )}

      {/* Modal de conteúdo personalizado */}
      {showContentModal && (
        <ContentModal
          content={modalContent}
          onClose={() => setShowContentModal(false)}
        />
      )}

      {/* Modal de sub-fluxograma */}
      {showSubFlowModal && selectedSubFlow && (
        <SubFlowModal
          subFlow={selectedSubFlow}
          publishedFlows={publishedFlows}
          onClose={() => setShowSubFlowModal(false)}
        />
      )}
    </>
  );
};

// Wrapper com ReactFlowProvider
const InteractiveFlowViewer = (props: InteractiveFlowViewerProps) => {
  return (
    <ReactFlowProvider>
      <InteractiveFlowViewerContent {...props} />
    </ReactFlowProvider>
  );
};

export default InteractiveFlowViewer;