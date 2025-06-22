// services/ai/analysis/promptAnalyzer.ts - Análise de Prompts e Diagnósticos

/**
 * Componente especializado na análise de prompts e sugestões de otimização
 */
export class PromptAnalyzer {
  
  /**
   * Analisa prompt e sugere otimizações
   */
  static analyzePrompt(prompt: string): {
    score: number;
    suggestions: string[];
    estimatedComplexity: 'simple' | 'medium' | 'complex';
    detectedKeywords: string[];
    speedOptimizations: string[];
  } {
    let score = 50;
    const suggestions: string[] = [];
    const speedOptimizations: string[] = [];
    
    // Análise de tamanho
    if (prompt.length < 20) {
      suggestions.push('Prompt muito curto. Adicione mais detalhes sobre o processo.');
      score -= 20;
    } else if (prompt.length > 500) {
      suggestions.push('Prompt muito longo. Tente ser mais conciso.');
      score -= 10;
    } else {
      score += 10;
      speedOptimizations.push('✅ Tamanho do prompt adequado para processamento rápido');
    }
    
    // Detectar palavras-chave de processo
    const processKeywords = ['processo', 'fluxo', 'sistema', 'validar', 'processar', 'verificar', 'analisar'];
    const detectedKeywords = processKeywords.filter(keyword => 
      prompt.toLowerCase().includes(keyword)
    );
    
    if (detectedKeywords.length > 0) {
      score += detectedKeywords.length * 5;
      speedOptimizations.push(`✅ ${detectedKeywords.length} palavra(s)-chave detectada(s) - facilita geração da IA`);
    } else {
      suggestions.push('Inclua palavras-chave como "processo", "validar", "verificar" para melhor contexto.');
    }
    
    // Detectar verbos de ação
    const actionVerbs = ['criar', 'gerar', 'enviar', 'calcular', 'aprovar', 'rejeitar'];
    const hasActionVerbs = actionVerbs.some(verb => prompt.toLowerCase().includes(verb));
    
    if (hasActionVerbs) {
      score += 15;
      speedOptimizations.push('✅ Verbos de ação presentes - IA gerará sequência lógica clara');
    } else {
      suggestions.push('Use verbos de ação para descrever as etapas (ex: "validar", "processar", "enviar").');
    }
    
    // Detectar estrutura sequencial
    const sequenceWords = ['primeiro', 'depois', 'então', 'finalmente', 'em seguida'];
    const hasSequence = sequenceWords.some(word => prompt.toLowerCase().includes(word));
    
    if (hasSequence) {
      score += 10;
      speedOptimizations.push('✅ Indicadores de sequência presentes - layout linear otimizado');
    } else {
      suggestions.push('Use palavras que indiquem sequência: "primeiro", "depois", "então", "finalmente".');
    }
    
    // Estimar complexidade
    let estimatedComplexity: 'simple' | 'medium' | 'complex' = 'simple';
    const decisionWords = ['se', 'caso', 'decisão', 'aprovar', 'rejeitar', 'válido'];
    const hasDecisions = decisionWords.some(word => prompt.toLowerCase().includes(word));
    
    if (prompt.length > 200 && hasDecisions && detectedKeywords.length > 3) {
      estimatedComplexity = 'complex';
      suggestions.push('Processo complexo detectado - pode precisar de mais tempo de geração');
    } else if (prompt.length > 100 || hasDecisions || detectedKeywords.length > 1) {
      estimatedComplexity = 'medium';
      speedOptimizations.push('✅ Complexidade média - geração rápida esperada');
    } else {
      speedOptimizations.push('✅ Processo simples - geração muito rápida esperada');
    }
    
    // Otimizações específicas de velocidade
    if (score >= 80) {
      speedOptimizations.push('🚀 Prompt otimizado - alta chance de layout direto da IA (sem pós-processamento)');
    } else if (score >= 60) {
      speedOptimizations.push('⚡ Prompt bom - processamento rápido esperado');
    } else {
      suggestions.push('💡 Melhore o prompt para geração mais rápida');
    }
    
    // Limitar score
    score = Math.max(0, Math.min(100, score));
    
    return {
      score,
      suggestions,
      estimatedComplexity,
      detectedKeywords,
      speedOptimizations
    };
  }
}