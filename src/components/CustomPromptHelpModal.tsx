import React from 'react';
import { X, Lightbulb, Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface CustomPromptHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
}

const CustomPromptHelpModal: React.FC<CustomPromptHelpModalProps> = ({
  isOpen,
  onClose,
  onSelectPrompt
}) => {
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const promptExamples = [
    {
      category: "📝 Instruções Específicas de Formatação",
      prompts: [
        "Transforme este texto em uma lista numerada com explicações detalhadas",
        "Converta para formato de perguntas e respostas (FAQ)",
        "Reorganize em tópicos com subtítulos",
        "Estruture como um checklist prático",
        "Formate como um timeline cronológico"
      ]
    },
    {
      category: "🎭 Mudanças de Tom e Estilo",
      prompts: [
        "Reescreva em tom mais formal e acadêmico",
        "Torne mais conversacional e acessível",
        "Adapte para público técnico/executivo",
        "Escreva como se fosse um tutorial passo a passo",
        "Transforme em linguagem jornalística",
        "Converta para estilo publicitário persuasivo"
      ]
    },
    {
      category: "🔄 Transformações de Conteúdo",
      prompts: [
        "Resuma este texto em 3 parágrafos principais",
        "Expanda este tópico com mais detalhes e exemplos",
        "Converta em formato de apresentação/slides",
        "Transforme em estrutura de artigo científico",
        "Crie um resumo executivo de uma página",
        "Desenvolva em formato de curso online"
      ]
    },
    {
      category: "🔍 Análises e Melhorias Específicas",
      prompts: [
        "Identifique e melhore argumentos fracos",
        "Adicione dados e estatísticas relevantes",
        "Inclua exemplos práticos e casos reais",
        "Torne mais persuasivo para vendas",
        "Fortaleça a estrutura argumentativa",
        "Adicione citações e referências"
      ]
    },
    {
      category: "👥 Adaptações de Público",
      prompts: [
        "Simplifique para iniciantes no assunto",
        "Adapte para gerentes e tomadores de decisão",
        "Reescreva para estudantes universitários",
        "Ajuste para especialistas técnicos",
        "Torne adequado para redes sociais",
        "Adapte para apresentação oral"
      ]
    }
  ];

  const handleCopyPrompt = async (prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPrompt(prompt);
      setTimeout(() => setCopiedPrompt(null), 2000);
    } catch (error) {
      // Fallback para browsers mais antigos
      const textarea = document.createElement('textarea');
      textarea.value = prompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedPrompt(prompt);
      setTimeout(() => setCopiedPrompt(null), 2000);
    }
  };

  const handleSelectPrompt = (prompt: string) => {
    onSelectPrompt(prompt);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl max-h-[90vh] w-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <Lightbulb className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Como usar o Prompt Personalizado</h2>
              <p className="text-gray-600 mt-1">Exemplos práticos para transformar seu texto</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="flex items-center justify-center w-10 h-10 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">💡 Como usar:</h3>
            <ol className="text-blue-800 space-y-1 text-sm">
              <li><strong>1.</strong> Selecione o texto que deseja transformar no editor</li>
              <li><strong>2.</strong> Clique em qualquer exemplo abaixo para copiá-lo</li>
              <li><strong>3.</strong> Cole na caixa "Prompt Personalizado" ou clique em "Usar" para aplicar diretamente</li>
              <li><strong>4.</strong> Clique em "Aplicar Prompt" para processar</li>
            </ol>
          </div>

          <div className="space-y-6">
            {promptExamples.map((category, categoryIndex) => (
              <div key={categoryIndex} className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {category.category}
                </h3>
                <div className="grid gap-3">
                  {category.prompts.map((prompt, promptIndex) => (
                    <div
                      key={promptIndex}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                    >
                      <span className="text-gray-700 flex-1 text-sm">
                        "{prompt}"
                      </span>
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleCopyPrompt(prompt)}
                          className="flex items-center space-x-1 px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors"
                        >
                          {copiedPrompt === prompt ? (
                            <>
                              <CheckCircle className="w-3 h-3 text-green-600" />
                              <span className="text-green-600">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleSelectPrompt(prompt)}
                          className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                          Usar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-green-900 mb-2">🚀 Dicas Avançadas:</h3>
            <ul className="text-green-800 space-y-1 text-sm">
              <li><strong>•</strong> Combine instruções: "Resuma em 3 parágrafos E torne mais técnico"</li>
              <li><strong>•</strong> Seja específico: "Adicione 3 exemplos práticos de empresas brasileiras"</li>
              <li><strong>•</strong> Defina formato: "Liste em bullet points com subtítulos"</li>
              <li><strong>•</strong> Especifique tom: "Use linguagem informal mas profissional"</li>
              <li><strong>•</strong> Indique público: "Para estudantes de ensino médio"</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>💡 Dica: Quanto mais específico o prompt, melhor o resultado!</span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomPromptHelpModal;