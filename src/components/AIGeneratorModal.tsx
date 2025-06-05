import React, { useState, useEffect } from 'react';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateFlowchart: (prompt: string, options: GenerationOptions) => void;
  isLoading: boolean;
}

interface GenerationOptions {
  includeDecisions: boolean;
  detectLoops: boolean;
  useThematicColors: boolean;
  addIcons: boolean;
  complexity: 'simple' | 'medium' | 'complex';
  style: 'professional' | 'creative' | 'minimal';
}

const AIGeneratorModal: React.FC<AIGeneratorModalProps> = ({
  isOpen,
  onClose,
  onGenerateFlowchart,
  isLoading
}) => {
  const [prompt, setPrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [options, setOptions] = useState<GenerationOptions>({
    includeDecisions: true,
    detectLoops: true,
    useThematicColors: true,
    addIcons: true,
    complexity: 'medium',
    style: 'professional'
  });

  // Exemplos categorizados
// Exemplos categorizados
const examples = {
  civil: [
    "Processo de execução de título executivo extrajudicial com penhora de bens e adjudicação",
    "Ação de cobrança com citação, contestação, audiência de conciliação e sentença",
    "Processo de divórcio consensual com partilha de bens e guarda dos filhos",
    "Ação de despejo por falta de pagamento com notificação e cumprimento de sentença"
  ],
  criminal: [
    "Procedimento de flagrante delito desde prisão até audiência de custódia",
    "Processo criminal comum com denúncia, citação, interrogatório e julgamento",
    "Procedimento de júri popular com pronúncia, libelo e sessão de julgamento",
    "Execução penal com progressão de regime e livramento condicional"
  ],
  trabalhista: [
    "Reclamação trabalhista com petição inicial, audiência inicial e instrução",
    "Processo de execução trabalhista com cálculos, penhora e pagamento",
    "Ação de acidente de trabalho com perícia médica e indenização",
    "Dissídio coletivo com negociação, mediação e decisão normativa"
  ]
};

  const [activeCategory, setActiveCategory] = useState<keyof typeof examples>('civil');

  // Fechar modal com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, isLoading, onClose]);

  // Prevenir scroll do body quando modal aberto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen]);

  const handleGenerate = () => {
    if (prompt.trim() && !isLoading) {
      onGenerateFlowchart(prompt.trim(), options);
    }
  };

  const handleExampleClick = (example: string) => {
    if (!isLoading) {
      setPrompt(example);
    }
  };

  const updateOption = (key: keyof GenerationOptions, value: any) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  const getComplexityDescription = (complexity: GenerationOptions['complexity']) => {
    const descriptions = {
      simple: "Até 5 elementos - Ideal para processos básicos",
      medium: "5-15 elementos - Balanceado para maioria dos casos",
      complex: "15+ elementos - Para processos detalhados"
    };
    return descriptions[complexity] || '';
  };

  const getStyleDescription = (style: GenerationOptions['style']) => {
    const descriptions = {
      professional: "Cores neutras e layout corporativo",
      creative: "Cores vibrantes e elementos visuais",
      minimal: "Design limpo com foco na funcionalidade"
    };
    return descriptions[style] || '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-2xl">🤖</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">AI Flowchart Generator</h2>
                <p className="text-blue-100 text-sm">
                  Descreva seu processo e deixe a IA criar o fluxograma perfeito
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="text-white hover:text-blue-100 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-all duration-200 disabled:opacity-50"
              title="Fechar (ESC)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          <div className="p-6 space-y-6">
            
            {/* Instructions */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center space-x-2">
                <span>💡</span>
                <span>Como funciona a magia:</span>
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
                <ul className="space-y-2">
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Descreva detalhadamente</strong> seu processo ou algoritmo</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>IA analisa</strong> e estrutura automaticamente</span>
                  </li>
                </ul>
                <ul className="space-y-2">
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Fluxograma criado</strong> com suas cores e estilos</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-blue-500 mt-0.5">▸</span>
                    <span><strong>Edite livremente</strong> o resultado gerado</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Input Area */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                🎯 Descreva seu fluxograma:
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Sistema de e-commerce completo começando com login do usuário, navegação por produtos, adição ao carrinho, processo de checkout com validação de pagamento, confirmação de pedido e envio de email de confirmação..."
                className="w-full h-32 px-4 py-3 border-2 border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                disabled={isLoading}
                maxLength={2000}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {prompt.length}/2000 caracteres
                </span>
                <span className="text-xs text-blue-600 font-medium">
                  💡 Quanto mais detalhes, melhor o resultado
                </span>
              </div>
            </div>

            {/* Examples by Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                📋 Exemplos por categoria:
              </label>
              
              {/* Category Tabs */}
              <div className="flex space-x-1 mb-4 bg-gray-100 rounded-lg p-1">
              {Object.keys(examples).map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category as keyof typeof examples)}
                  disabled={isLoading}
                  className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    activeCategory === category
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 disabled:opacity-50'
                  }`}
                >
                  {category === 'civil' && '⚖️ Civil'}
                  {category === 'criminal' && '🔒 Criminal'}
                  {category === 'trabalhista' && '👔 Trabalhista'}
                </button>
              ))}
              </div>

              {/* Examples List */}
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {examples[activeCategory].map((example, index) => (
                  <button
                    key={index}
                    onClick={() => handleExampleClick(example)}
                    disabled={isLoading}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <span className="text-blue-600 font-medium group-hover:text-blue-700">→</span> {example}
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced Options */}
            <div className="border-t pt-4">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                disabled={isLoading}
                className="flex items-center justify-between w-full text-left text-sm font-semibold text-gray-800 mb-3 hover:text-blue-600 transition-colors disabled:opacity-50"
              >
                <span className="flex items-center space-x-2">
                  <span>⚙️</span>
                  <span>Opções Avançadas de Geração</span>
                </span>
                <span className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>
              
              {showAdvanced && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-lg border">
                  
                  {/* Checkboxes */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={options.includeDecisions}
                        onChange={(e) => updateOption('includeDecisions', e.target.checked)}
                        disabled={isLoading}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                      />
                      <span className="text-sm text-gray-700">
                        <strong>Incluir nós de decisão</strong> - Detectar pontos de escolha
                      </span>
                    </label>
                    
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={options.detectLoops}
                        onChange={(e) => updateOption('detectLoops', e.target.checked)}
                        disabled={isLoading}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                      />
                      <span className="text-sm text-gray-700">
                        <strong>Detectar loops</strong> - Identificar processos repetitivos
                      </span>
                    </label>
                    
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={options.useThematicColors}
                        onChange={(e) => updateOption('useThematicColors', e.target.checked)}
                        disabled={isLoading}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                      />
                      <span className="text-sm text-gray-700">
                        <strong>Cores temáticas</strong> - Aplicar paleta baseada no contexto
                      </span>
                    </label>
                    
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={options.addIcons}
                        onChange={(e) => updateOption('addIcons', e.target.checked)}
                        disabled={isLoading}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                      />
                      <span className="text-sm text-gray-700">
                        <strong>Adicionar ícones</strong> - Incluir emojis contextuais
                      </span>
                    </label>
                  </div>

                  {/* Complexity Slider */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Complexidade: <strong>{options.complexity}</strong>
                    </label>
                    <div className="flex items-center space-x-4">
                      <span className="text-xs text-gray-500">Simples</span>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        value={options.complexity === 'simple' ? 0 : options.complexity === 'medium' ? 1 : 2}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          updateOption('complexity', val === 0 ? 'simple' : val === 1 ? 'medium' : 'complex');
                        }}
                        disabled={isLoading}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                      />
                      <span className="text-xs text-gray-500">Complexo</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {getComplexityDescription(options.complexity)}
                    </p>
                  </div>

                  {/* Style Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estilo Visual:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['professional', 'creative', 'minimal'] as const).map((style) => (
                        <button
                          key={style}
                          onClick={() => updateOption('style', style)}
                          disabled={isLoading}
                          className={`p-3 text-xs rounded-lg border-2 transition-all duration-200 ${
                            options.style === style
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 disabled:opacity-50'
                          }`}
                        >
                          <div className="font-medium mb-1 capitalize">{style}</div>
                          <div className="text-gray-500">{getStyleDescription(style)}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-xs text-gray-500 flex items-center space-x-2">
              <span>Powered by</span>
              <strong className="text-blue-600">DeepSeek AI</strong>
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            </div>
            {isLoading && (
              <div className="text-xs text-blue-600 flex items-center space-x-2">
                <div className="animate-spin h-3 w-3 border border-blue-600 border-t-transparent rounded-full"></div>
                <span>Processando com IA...</span>
              </div>
            )}
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isLoading}
              className="px-6 py-2 text-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-md hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 font-medium shadow-lg"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>Gerar Fluxograma</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-95 flex items-center justify-center backdrop-blur-sm">
            <div className="text-center max-w-md">
              <div className="animate-spin h-16 w-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                🤖 IA criando seu fluxograma...
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Analisando o processo e estruturando elementos
              </p>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-xs text-blue-700 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>📝 Processando texto</span>
                    <span className="text-green-600">✓</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>🧠 Analisando estrutura</span>
                    <div className="animate-pulse text-blue-600">⏳</div>
                  </div>
                  <div className="flex items-center justify-between opacity-50">
                    <span>🎨 Aplicando estilos</span>
                    <span>⏸️</span>
                  </div>
                  <div className="flex items-center justify-between opacity-50">
                    <span>📊 Gerando fluxograma</span>
                    <span>⏸️</span>
                  </div>
                </div>
                <p className="text-xs text-blue-600 mt-3 font-medium">
                  💡 Isso pode levar 15-45 segundos
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIGeneratorModal;