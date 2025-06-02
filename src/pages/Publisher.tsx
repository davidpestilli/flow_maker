// SUBSTITUIR TODO o conteúdo do Publisher.tsx por:

import React from 'react';
import type { Node, Edge } from "reactflow";

interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
}

interface PublisherProps {
  publishedFlows: PublishedFlow[];
}

const Publisher = ({ publishedFlows }: PublisherProps) => {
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

  return (
    <div className="h-full bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="text-4xl">📤</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Publisher</h1>
              <p className="text-gray-600">Seus fluxogramas publicados</p>
            </div>
          </div>
          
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
            {publishedFlows.map((flow) => (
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

                  <div className="flex space-x-2">
                    <button className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors">
                      👁️ Visualizar
                    </button>
                    <button className="flex-1 px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
                      📥 Exportar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Funcionalidades futuras */}
        {publishedFlows.length > 0 && (
          <div className="mt-12 bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center space-x-2">
              <span>🚀</span>
              <span>Funcionalidades em desenvolvimento</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <span>🖼️</span>
                <span>Exportar como PNG/SVG</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>📋</span>
                <span>Exportar como PDF</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>💾</span>
                <span>Salvar no banco</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>🔗</span>
                <span>Compartilhar links</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Publisher;