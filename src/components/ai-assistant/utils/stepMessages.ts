// ai-assistant/utils/stepMessages.ts
export const getStepMessage = (currentStep: string) => {
  switch (currentStep) {
    case 'schema': return '🧠 Analisando com OpenAI GPT-4...';
    case 'flowchart': return '⚡ Gerando estrutura do fluxograma...';
    case 'rendering': return '🎨 Renderizando em tempo real...';
    case 'complete': return '🎉 Fluxograma criado com sucesso!';
    default: return '⏳ Preparando geração...';
  }
};