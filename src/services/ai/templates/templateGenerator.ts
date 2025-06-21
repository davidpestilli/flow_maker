import type { ReactFlowResult, GenerationOptions } from '../../../types/flowTypes';

export class TemplateGenerator {
  /**
   * Generate flowchart from text prompt using templates
   */
  static generateFromPrompt(prompt: string, options: GenerationOptions): ReactFlowResult {
    console.log('🎯 Gerando template a partir do prompt...');
    
    // Analyze prompt to determine template type
    const templateType = this.detectTemplateType(prompt);
    const processSteps = this.extractProcessSteps(prompt);
    
    return this.generateTemplate(templateType, processSteps, options, prompt);
  }
  
  private static detectTemplateType(prompt: string): 'linear' | 'decision' | 'approval' | 'data_flow' {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('aprovação') || lowerPrompt.includes('validação')) {
      return 'approval';
    } else if (lowerPrompt.includes('decisão') || lowerPrompt.includes('escolha')) {
      return 'decision';
    } else if (lowerPrompt.includes('dados') || lowerPrompt.includes('processamento')) {
      return 'data_flow';
    } else {
      return 'linear';
    }
  }
  
  private static extractProcessSteps(prompt: string): string[] {
    // Simple extraction logic
    const sentences = prompt.split(/[.!?]+/).filter(s => s.trim().length > 5);
    
    if (sentences.length >= 3) {
      return sentences.slice(0, 6).map(s => s.trim());
    }
    
    return [
      'Início',
      'Processamento',
      'Validação', 
      'Resultado',
      'Fim'
    ];
  }
  
  private static generateTemplate(
    type: string, 
    steps: string[], 
    options: GenerationOptions,
    originalPrompt: string
  ): ReactFlowResult {
    const nodes = steps.map((step, index) => ({
      id: `template-${index}`,
      type: 'custom',
      position: { x: 400, y: 100 + (index * 150) },
      data: {
        label: step.length > 40 ? step.slice(0, 37) + '...' : step,
        text: step,
        backgroundColor: index === 0 ? '#10b981' : 
                        index === steps.length - 1 ? '#6b7280' : '#3b82f6',
        textColor: '#ffffff',
        fontSize: 14,
        selectedIcon: options.addIcons ? this.getStepIcon(step, index) : ''
      }
    }));
    
    const edges = [];
    for (let i = 0; i < steps.length - 1; i++) {
      edges.push({
        id: `template-edge-${i}`,
        source: `template-${i}`,
        target: `template-${i + 1}`,
        type: 'smoothstep',
        animated: true
      });
    }
    
    return {
      title: `Template: ${type}`,
      description: `Template inteligente baseado em: ${originalPrompt.slice(0, 100)}...`,
      nodes,
      edges
    };
  }
  
  private static getStepIcon(step: string, index: number): string {
    if (index === 0) return '🚀';
    if (step.toLowerCase().includes('validação')) return '✅';
    if (step.toLowerCase().includes('erro')) return '❌';
    if (step.toLowerCase().includes('decisão')) return '❓';
    return '⚙️';
  }
}