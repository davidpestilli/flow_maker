// PublicViewerPage.tsx - Página dedicada para visualização pública de fluxogramas (HOOKS CORRIGIDOS)
import { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import InteractiveFlowViewer from '../components/InteractiveFlowViewer';
import { FlowService } from '../services/flowService';

interface PublicFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  description?: string;
  tags?: string[];
  category?: string;
}

interface PublicViewerPageProps {
  flowId: string;
  onClose?: () => void;
}

const PublicViewerPage = ({ flowId, onClose }: PublicViewerPageProps) => {
  // ✅ TODOS OS HOOKS SEMPRE NO TOPO - SEM CONDICIONAIS
  const [flow, setFlow] = useState<PublicFlow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [publishedFlows, setPublishedFlows] = useState<PublicFlow[]>([]);
  const [showPublicMessage, setShowPublicMessage] = useState(true);

  // ✅ useEffect sempre executa - sem condicionais
  useEffect(() => {
    const loadPublicFlow = async () => {
      if (!flowId) {
        setError('ID do fluxograma não fornecido');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        console.log('🔍 Tentando carregar fluxo público:', flowId);
        console.log('🔍 URL atual:', window.location.href);
        
        const result = await FlowService.loadPublicFlow(flowId);
        console.log('🔍 Resultado loadPublicFlow:', result);
        
        if (result.success && result.flow) {
          const publicFlow: PublicFlow = {
            id: result.flow.id,
            title: result.flow.title,
            nodes: result.flow.nodes,
            edges: result.flow.edges,
            description: result.flow.description,
            tags: result.flow.tags,
            category: result.flow.category
          };
          
          setFlow(publicFlow);
          
          // Registrar visualização (não bloquear se falhar)
          FlowService.logFlowView(flowId).catch(err => {
            console.warn('Falha ao registrar visualização:', err);
          });
          
          // Carregar sub-fluxos de forma recursiva (todos os níveis)
          const loadSubFlows = async () => {
            // Função recursiva para carregar subfluxos em todos os níveis
            const loadSubFlowsRecursively = async (flowsToProcess: PublicFlow[]): Promise<PublicFlow[]> => {
              const allFlows: PublicFlow[] = [...flowsToProcess];
              const processedIds = new Set(flowsToProcess.map(f => f.id));
              
              let hasNewFlows = true;
              let recursionLevel = 0;
              const maxRecursionLevel = 10; // Proteção contra loops infinitos
              
              while (hasNewFlows && recursionLevel < maxRecursionLevel) {
                hasNewFlows = false;
                const newSubFlowIds = new Set<string>();
                
                console.log(`🔄 Buscando subfluxos no nível ${recursionLevel + 1}...`);
                
                // Buscar linkedFlowIds em TODOS os fluxos já carregados
                allFlows.forEach(flow => {
                  flow.nodes.forEach(node => {
                    if (node.data.isInteractive && 
                        node.data.actionType === 'subflow' && 
                        node.data.linkedFlowId && 
                        !processedIds.has(node.data.linkedFlowId)) {
                      newSubFlowIds.add(node.data.linkedFlowId);
                      console.log(`🔍 Encontrado novo subfluxo: ${node.data.linkedFlowId} (nível ${recursionLevel + 2})`);
                    }
                  });
                });
                
                // Carregar novos subfluxos encontrados
                for (const subFlowId of newSubFlowIds) {
                  try {
                    const subResult = await FlowService.loadPublicFlow(subFlowId);
                    if (subResult.success && subResult.flow) {
                      const subFlow: PublicFlow = {
                        id: subResult.flow.id,
                        title: subResult.flow.title,
                        nodes: subResult.flow.nodes,
                        edges: subResult.flow.edges,
                        description: subResult.flow.description,
                        tags: subResult.flow.tags,
                        category: subResult.flow.category
                      };
                      
                      allFlows.push(subFlow);
                      processedIds.add(subFlowId);
                      hasNewFlows = true;
                      
                      console.log(`✅ Subfluxo carregado: "${subFlow.title}" (${subFlowId})`);
                    } else {
                      console.warn(`⚠️ Sub-fluxo ${subFlowId} não é público ou não existe`);
                    }
                  } catch (err) {
                    console.warn(`❌ Erro ao carregar sub-fluxo ${subFlowId}:`, err);
                  }
                }
                
                recursionLevel++;
              }
              
              if (recursionLevel >= maxRecursionLevel) {
                console.warn(`⚠️ Limite de recursão atingido (${maxRecursionLevel} níveis). Possível loop circular detectado.`);
              }
              
              console.log(`🎯 Carregamento recursivo concluído. Total de fluxos: ${allFlows.length} (${recursionLevel} níveis processados)`);
              return allFlows;
            };
            
            // Iniciar carregamento recursivo com o fluxo principal
            const allFlows = await loadSubFlowsRecursively([publicFlow]);
            
            // Definir todos os fluxos carregados
            setPublishedFlows(allFlows);
          };

          // Executar carregamento de sub-fluxos
          await loadSubFlows();

        } else {
          setError(result.error || 'Fluxo não encontrado ou não disponível publicamente');
        }
      } catch (err) {
        console.error('Erro ao carregar fluxo público:', err);
        setError('Erro inesperado ao carregar o fluxograma');
      } finally {
        setLoading(false);
      }
    };

    loadPublicFlow();
  }, [flowId]); // Apenas dependência de flowId

  // ✅ RENDERIZAÇÃO CONDICIONAL APENAS NO JSX - NÃO NOS HOOKS

  // Estado de carregamento
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Carregando fluxograma...</h2>
          <p className="text-gray-500">Aguarde um momento</p>
        </div>
      </div>
    );
  }

  // Estado de erro
  if (error || !flow) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-6xl mb-4">😕</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Fluxograma não encontrado
            </h2>
            <p className="text-gray-600 mb-6">
              {error || 'Este fluxograma não existe ou não está disponível publicamente.'}
            </p>
            
            <div className="space-y-4">
              <div className="text-sm text-gray-500">
                <p><strong>Possíveis motivos:</strong></p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>O link está incorreto ou expirou</li>
                  <li>O fluxograma foi removido pelo criador</li>
                  <li>O fluxograma foi tornado privado</li>
                  <li>Problema de conexão com o servidor</li>
                </ul>
              </div>
              
              {onClose && (
                <button
                  onClick={onClose}
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Voltar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Renderizar visualizador (flow já foi validado acima)
  return (
    <div className="h-screen w-screen bg-gray-50 overflow-hidden">
      {/* Header minimalista */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-800 truncate max-w-md">
                {flow.title}
              </h1>
              <p className="text-xs text-gray-500">
                Fluxograma interativo
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Indicador de modo público */}
          <div className="flex items-center space-x-2 bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span className="text-sm font-medium text-green-700">Acesso Público</span>
          </div>
          
          {/* Botão de fechar (se disponível) */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              title="Fechar visualizador"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Visualizador em tela cheia */}
      <div className="h-[calc(100vh-80px)] relative">
        {/* Aviso para usuários não logados */}
        {showPublicMessage && (
          <div className="absolute top-4 left-4 z-10 bg-blue-50 border border-blue-200 rounded-lg p-3 shadow-sm max-w-sm">
            <div className="flex items-start space-x-2">
              <span className="text-blue-500 text-sm">ℹ️</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-800 mb-1">
                  Visualização Pública
                </p>
                <p className="text-xs text-blue-600">
                  Este fluxograma foi compartilhado publicamente. Você pode visualizar e interagir, mas não editar.
                </p>
              </div>
              <button
                onClick={() => setShowPublicMessage(false)}
                className="ml-2 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full p-1 transition-colors"
                title="Fechar mensagem"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        <InteractiveFlowViewer
          flow={flow}
          publishedFlows={publishedFlows}
          onClose={onClose || (() => {})}
          isSubFlow={false}
        />
        
        {/* Marca d'água discreta */}
        <div className="absolute bottom-4 right-4 z-10">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-sm border border-gray-200">
            <p className="text-xs text-gray-500 flex items-center space-x-1">
              <span>Criado com</span>
              <span className="font-semibold text-blue-600">Flow Creator</span>
            </p>
          </div>
        </div>
      </div>

      {/* Meta tags dinâmicas para compartilhamento */}
      {typeof document !== 'undefined' && (
        <>
          {/* Atualizar título da página */}
          {(document.title = `${flow.title} - Flow Creator`)}
          
          {/* Meta description dinâmica */}
          {(() => {
            let metaDescription = document.querySelector('meta[name="description"]');
            if (!metaDescription) {
              metaDescription = document.createElement('meta');
              metaDescription.setAttribute('name', 'description');
              document.head.appendChild(metaDescription);
            }
            metaDescription.setAttribute('content', 
              flow.description || 
              `Visualize o fluxograma interativo "${flow.title}" criado com Flow Creator. ${flow.nodes.length} elementos e ${flow.edges.length} conexões.`
            );
            return null;
          })()}
        </>
      )}
    </div>
  );
};

export default PublicViewerPage;