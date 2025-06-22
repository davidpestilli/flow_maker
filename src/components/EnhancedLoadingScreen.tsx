import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Zap, Target, BarChart3, Sparkles, X } from 'lucide-react';

interface ProcessStep {
  id: string;
  label: string;
  detail: string;
  status: 'pending' | 'running' | 'completed' | 'optimizing';
  duration?: number;
  icon: React.ReactNode;
  tips?: string[];
}

interface GenerationStats {
  promptScore?: number;
  estimatedComplexity?: 'simple' | 'medium' | 'complex';
  detectedKeywords?: string[];
  speedOptimizations?: string[];
  aiQualityScore?: number;
  layoutType?: string;
  nodeCount?: number;
  processingTime?: string;
}

interface EnhancedLoadingProps {
  isVisible: boolean;
  loadingData?: {
    step?: string;
    logs?: string[];
    stats?: GenerationStats;
    currentEvent?: any;
  };
  onCancel?: () => void;
  showCompletion?: boolean;
  completionData?: {
    success: boolean;
    title: string;
    type: 'ai_generated' | 'fallback_generated';
    timestamp: Date;
    stats: any;
  };
}

const EnhancedLoadingScreen: React.FC<EnhancedLoadingProps> = ({ 
  isVisible, 
  loadingData,
  onCancel,
  showCompletion,
  completionData
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [displayLogs, setDisplayLogs] = useState<string[]>([]);
  const [logCount, setLogCount] = useState(0);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && onCancel) {
      onCancel();
    }
  };

  const steps: ProcessStep[] = [
    {
      id: 'analysis',
      label: 'Análise do Prompt',
      detail: 'Analisando estrutura e complexidade',
      status: 'pending',
      icon: <Target className="w-5 h-5" />,
      tips: [
        'Detectando palavras-chave do processo',
        'Avaliando complexidade e estimando tempo',
        'Identificando otimizações possíveis'
      ]
    },
    {
      id: 'generation',
      label: 'Geração pela IA',
      detail: 'Criando estrutura do fluxograma',
      status: 'pending',
      icon: <Sparkles className="w-5 h-5" />,
      tips: [
        'Comunicando com API DeepSeek',
        'Solicitando layout final otimizado',
        'Processando resposta estruturada'
      ]
    },
    {
      id: 'quality',
      label: 'Avaliação de Qualidade',
      detail: 'Verificando qualidade do layout',
      status: 'pending',
      icon: <BarChart3 className="w-5 h-5" />,
      tips: [
        'Calculando score de qualidade do layout',
        'Verificando espaçamento e sobreposições',
        'Determinando necessidade de otimização'
      ]
    },
    {
      id: 'optimization',
      label: 'Otimização de Layout',
      detail: 'Aplicando ajustes finais',
      status: 'pending',
      icon: <Zap className="w-5 h-5" />,
      tips: [
        'Corrigindo posicionamento de nós',
        'Aplicando espaçamento otimizado',
        'Centralizando e alinhando elementos'
      ]
    },
    {
      id: 'conversion',
      label: 'Conversão Final',
      detail: 'Preparando para exibição',
      status: 'pending',
      icon: <CheckCircle className="w-5 h-5" />,
      tips: [
        'Convertendo para formato ReactFlow',
        'Gerando estatísticas finais',
        'Validando estrutura completa'
      ]
    }
  ];

  // Atualizar estado baseado nos dados recebidos
  useEffect(() => {
    if (!isVisible || !loadingData?.currentEvent) return;

    const { step, status } = loadingData.currentEvent;
    const stepIndex = steps.findIndex(s => s.id === step);
    
    if (stepIndex >= 0) {
      if (status === 'started' || status === 'progress') {
        setCurrentStep(stepIndex);
      } else if (status === 'completed') {
        setCurrentStep(Math.min(stepIndex + 1, steps.length - 1));
      }
    }

    // Atualizar logs com melhor gestão
    if (loadingData.logs) {
      // ✅ MODIFICADO: Se for conclusão, mostrar todos os logs; senão, manter últimos 15
      const newLogs = showCompletion 
        ? loadingData.logs 
        : loadingData.logs.slice(-15);
      setDisplayLogs(newLogs);
      setLogCount(loadingData.logs.length);
    }
  }, [loadingData, isVisible, showCompletion]);

  // Timer para tempo decorrido
  useEffect(() => {
    if (!isVisible) {
      setElapsedTime(0);
      setDisplayLogs([]); // Reset dos logs
      setLogCount(0); // Reset do contador
      return;
    }

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible]);

  const formatTime = (seconds: number) => {
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const getStepStatus = (index: number) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'running';
    return 'pending';
  };

  const stats = loadingData?.stats || {};

  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center backdrop-blur-sm z-[100]"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">IA Gerando Fluxograma Jurídico</h2>
                <p className="text-blue-100">Processamento inteligente em andamento</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <div className="text-sm text-blue-100">Tempo decorrido</div>
                <div className="text-xl font-mono font-bold">{formatTime(elapsedTime)}</div>
              </div>
              {onCancel && (
                <button
                  onClick={onCancel}
                  className="text-white hover:text-gray-200 transition-colors p-2"
                  title="Fechar"
                >
                  <X className="w-6 h-6" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex h-[650px]">
          {/* Painel esquerdo - Etapas */}
          <div className="w-2/5 p-6 border-r border-gray-200 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-600" />
              Progresso do Processamento
            </h3>
            
            <div className="space-y-4">
              {steps.map((step, index) => {
                const status = getStepStatus(index);
                const isActive = index === currentStep;
                
                return (
                  <div
                    key={step.id}
                    className={`relative p-4 rounded-lg border-2 transition-all duration-300 ${
                      status === 'completed'
                        ? 'border-green-200 bg-green-50'
                        : isActive
                        ? 'border-blue-200 bg-blue-50 ring-2 ring-blue-100'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          status === 'completed'
                            ? 'bg-green-100 text-green-600'
                            : isActive
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {status === 'completed' ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          step.icon
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900">{step.label}</h4>
                          {status === 'running' && (
                            <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{step.detail}</p>
                        
                        {/* Tips para etapa ativa */}
                        {isActive && step.tips && (
                          <div className="mt-3 space-y-1">
                            {step.tips.map((tip, tipIndex) => (
                              <div
                                key={tipIndex}
                                className="text-xs text-blue-700 bg-blue-100 px-2 py-1 rounded flex items-center"
                              >
                                <div className="w-1 h-1 bg-blue-400 rounded-full mr-2"></div>
                                {tip}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Estatísticas do Prompt */}
            {stats.promptScore && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                  Análise do Prompt
                </h3>
                
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Score de Otimização</span>
                    <span className="text-lg font-bold text-purple-600">{stats.promptScore}/100</span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${stats.promptScore}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Complexidade: <span className="font-medium capitalize">{stats.estimatedComplexity}</span></span>
                    <span>Keywords: <span className="font-medium">{stats.detectedKeywords?.length || 0}</span></span>
                  </div>
                </div>
              </div>
            )}

            {/* Otimizações Detectadas */}
            {stats.speedOptimizations && stats.speedOptimizations.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2 text-green-700">🚀 Otimizações Aplicadas</h4>
                <div className="space-y-1">
                  {stats.speedOptimizations.slice(0, 3).map((opt, index) => (
                    <div key={index} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Painel direito - Logs em Tempo Real */}
          <div className="w-3/5 p-6 overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-medium text-lg flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-3 animate-pulse"></div>
                Logs em Tempo Real
              </h4>
              <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {logCount} logs capturados
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-4 text-sm font-mono h-[500px] overflow-y-auto border-2 border-gray-200">
              {displayLogs.length > 0 ? (
                <div className="space-y-2">
                  {displayLogs.map((log, index) => {
                    // Determinar cor baseada no conteúdo do log
                    let textColor = 'text-green-400';
                    let bgColor = '';
                    
                    if (log.includes('❌') || log.includes('Erro') || log.includes('ERROR')) {
                      textColor = 'text-red-400';
                      bgColor = 'bg-red-900 bg-opacity-20';
                    } else if (log.includes('⚠️') || log.includes('Warning') || log.includes('WARN')) {
                      textColor = 'text-yellow-400';
                      bgColor = 'bg-yellow-900 bg-opacity-20';
                    } else if (log.includes('✅') || log.includes('Sucesso') || log.includes('SUCCESS')) {
                      textColor = 'text-green-400';
                      bgColor = 'bg-green-900 bg-opacity-20';
                    } else if (log.includes('🚀') || log.includes('🎯') || log.includes('RAPIDAMENTE')) {
                      textColor = 'text-blue-400';
                      bgColor = 'bg-blue-900 bg-opacity-20';
                    } else if (log.includes('📊') || log.includes('🔄') || log.includes('Tentativa')) {
                      textColor = 'text-purple-400';
                    } else if (log.includes('🔧') || log.includes('otimização') || log.includes('OTIMIZAÇÃO')) {
                      textColor = 'text-cyan-400';
                    }
                    
                    return (
                      <div 
                        key={index} 
                        className={`${textColor} ${bgColor} p-2 rounded leading-relaxed hover:bg-opacity-40 transition-colors`}
                      >
                        <span className="text-gray-500 text-xs mr-2">
                          [{new Date().toLocaleTimeString()}]
                        </span>
                        {log}
                      </div>
                    );
                  })}
                  {/* ✅ MODIFICADO: Só mostrar "Processando..." se não estiver em conclusão */}
                  {!showCompletion && (
                    <div className="text-green-400 opacity-75 animate-pulse">
                      ▋ Processando...
                    </div>
                  )}
                  {/* ✅ ADICIONADO: Indicador de conclusão */}
                  {showCompletion && (
                    <div className="text-green-400 font-bold animate-none mt-4 p-2 bg-green-900 bg-opacity-20 rounded">
                      ✅ Processamento concluído - Todos os logs capturados
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-gray-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div>Aguardando logs do sistema...</div>
                    <div className="text-xs mt-2 opacity-75">Os logs aparecerão aqui em tempo real</div>
                  </div>
                </div>
              )}
            </div>

            {/* Estatísticas da Qualidade */}
            {stats.aiQualityScore && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 mt-4">
                <h4 className="font-medium mb-3 text-green-700">📊 Estatísticas da Geração</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Qualidade IA:</span>
                    <span className="font-bold ml-2 text-green-600">{stats.aiQualityScore}/100</span>
                  </div>
                  {stats.nodeCount && (
                    <div>
                      <span className="text-gray-600">Nós criados:</span>
                      <span className="font-bold ml-2">{stats.nodeCount}</span>
                    </div>
                  )}
                  {stats.layoutType && (
                    <div>
                      <span className="text-gray-600">Layout:</span>
                      <span className="font-bold ml-2 capitalize">{stats.layoutType.replace('_', ' ')}</span>
                    </div>
                  )}
                  {stats.processingTime && (
                    <div>
                      <span className="text-gray-600">Tempo total:</span>
                      <span className="font-bold ml-2">{stats.processingTime}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seção de Conclusão */}
        {showCompletion && completionData && (
          <div className="bg-green-50 border-t border-green-200 p-6">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-green-800 mb-2">
                ✅ Fluxograma Gerado com Sucesso!
              </h3>
              <p className="text-green-700">
                "{completionData.title}" foi criado e está pronto para uso.
              </p>
            </div>

            {/* Relatório Final */}
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <h4 className="font-semibold text-gray-800 mb-3">📊 Relatório Final</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Tipo de geração:</span>
                  <span className="font-medium ml-2">
                    {completionData.type === 'ai_generated' ? '🤖 IA Avançada' : '⚡ IA Local (Fallback)'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Horário de conclusão:</span>
                  <span className="font-medium ml-2">{completionData.timestamp.toLocaleTimeString()}</span>
                </div>
                {completionData.stats?.nodeCount && (
                  <div>
                    <span className="text-gray-600">Nós criados:</span>
                    <span className="font-medium ml-2">{completionData.stats.nodeCount}</span>
                  </div>
                )}
                {completionData.stats?.aiQualityScore && (
                  <div>
                    <span className="text-gray-600">Score de qualidade:</span>
                    <span className="font-medium ml-2">{completionData.stats.aiQualityScore}/100</span>
                  </div>
                )}
              </div>
            </div>

            {/* Botão para visualizar */}
            <div className="text-center mt-4">
              <button
                onClick={onCancel}
                className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Ver Fluxograma Gerado
              </button>
            </div>
          </div>
        )}

        {/* Footer com indicadores */}
        <div className="bg-gray-50 px-6 py-4 border-t">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                Sistema ativo
              </div>
              <div>
                Etapa {currentStep + 1} de {steps.length}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {stats.layoutType && (
                <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                  {stats.layoutType === 'ai_optimized' ? 'Layout IA Otimizado' : 'Layout Processado'}
                </div>
              )}
              {stats.processingTime && (
                <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                  {stats.processingTime === 'fast' ? 'Geração Rápida' : 'Processamento Completo'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLoadingScreen;