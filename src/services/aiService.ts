// services/aiService.ts - Orquestrador Principal do Sistema de IA

import type { GenerationOptions, ReactFlowResult } from './ai/types';
import { APIClient } from './ai/apiClient';
import { FlowAnalyzer } from './ai/flowAnalyzer';
import { LayoutEngine } from './ai/layoutEngine';
import { TemplateGenerator } from './ai/templateGenerator';
import { FlowConverter } from './ai/flowConverter';

/**
 * Serviço principal de geração de fluxogramas com IA
 * Orquestra todos os componentes do sistema
 */
export class AIFlowchartService {
  
  /**
   * Gera um fluxograma usando DeepSeek API com layout inteligente
   */
  static async generateFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    console.log('🚀 Iniciando geração de fluxograma com IA...');
    console.log('📝 Prompt:', prompt);
    console.log('⚙️ Opções:', options);
    
    try {
      // 1. Tentar gerar via API com retry automático
      const aiResponse = await APIClient.generateWithRetry(prompt, options, 2);
      console.log('✅ Resposta da API recebida');
      
      // 2. Aplicar layout automático inteligente
      const layoutResult = LayoutEngine.organizeFlowLayout(aiResponse.nodes, aiResponse.edges);
      console.log(`🎯 Layout aplicado: ${layoutResult.layoutType}`, layoutResult.metrics);
      
      // 3. Otimizar posições finais
      const optimizedNodes = LayoutEngine.optimizePositions(layoutResult.nodes);
      
      // 4. Validar layout
      const layoutValidation = LayoutEngine.validateLayout(optimizedNodes);
      if (!layoutValidation.isValid) {
        console.warn('⚠️ Problemas no layout:', layoutValidation.issues);
      }
      
      // 5. Converter para formato ReactFlow
      const conversionResult = FlowConverter.convertWithValidation({
        ...aiResponse,
        nodes: optimizedNodes
      });
      
      if (!conversionResult.result) {
        throw new Error(`Falha na conversão: ${conversionResult.validation.errors.join(', ')}`);
      }
      
      // 6. Gerar estatísticas e adicionar informações do layout
      const stats = FlowConverter.generateStats(conversionResult.result);
      console.log('📊 Estatísticas:', stats);
      
      // 7. Adicionar metadados do layout ao resultado
      const enhancedResult: ReactFlowResult = {
        ...conversionResult.result
      };
      
      // Adicionar metadados como propriedade adicional se suportado
      (enhancedResult as any).metadata = {
        layoutType: layoutResult.layoutType,
        layoutMetrics: layoutResult.metrics,
        generationStats: stats,
        prompt: prompt.slice(0, 100), // Primeiros 100 chars do prompt
        options: options
      };
      
      console.log('🎉 Fluxograma gerado com sucesso!');
      return enhancedResult;
      
    } catch (error) {
      console.error('❌ Erro na geração via API:', error);
      
      // Fallback para template local
      console.log('🔄 Tentando fallback com template...');
      return this.generateFallbackFlowchart(prompt, options);
    }
  }

  /**
   * Fallback com templates locais e layout inteligente
   */
  static async generateFallbackFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    console.log('🔄 Usando geração fallback com layout inteligente...');
    
    try {
      // 1. Gerar template baseado no contexto
      const templateData = TemplateGenerator.generateTemplate(prompt, options);
      console.log('📋 Template gerado:', templateData.title);
      
      // 2. Aplicar análise e validação
      const graphValidation = FlowAnalyzer.validateGraphIntegrity(templateData.nodes, templateData.edges);
      if (!graphValidation.isValid) {
        console.warn('⚠️ Problemas no grafo:', graphValidation.errors);
      }
      
      // 3. Aplicar layout automático
      const layoutResult = LayoutEngine.organizeFlowLayout(templateData.nodes, templateData.edges);
      console.log(`🎯 Layout fallback aplicado: ${layoutResult.layoutType}`);
      
      // 4. Otimizar posições
      const optimizedNodes = LayoutEngine.optimizePositions(layoutResult.nodes);
      
      // 5. Converter para ReactFlow
      const conversionResult = FlowConverter.convertWithValidation({
        ...templateData,
        nodes: optimizedNodes
      });
      
      if (!conversionResult.result) {
        throw new Error(`Falha na conversão fallback: ${conversionResult.validation.errors.join(', ')}`);
      }
      
      console.log('✅ Fallback gerado com sucesso!');
      return conversionResult.result;
      
    } catch (error) {
      console.error('❌ Erro no fallback:', error);
      
      // Último recurso: template mínimo
      return this.generateMinimalTemplate(prompt, options);
    }
  }

  /**
   * Template mínimo como último recurso
   */
  private static generateMinimalTemplate(
    prompt: string, 
    options: GenerationOptions
  ): ReactFlowResult {
    
    console.log('🆘 Gerando template mínimo baseado no prompt...');
    
    // Analisar prompt para gerar conteúdo mais contextual
    const promptLower = prompt.toLowerCase();
    
    // Gerar título baseado no prompt
    let title = 'Processo Básico';
    let processLabel = 'Processar';
    let processIcon = '⚙️';
    
    if (promptLower.includes('login') || promptLower.includes('autenticação')) {
      title = 'Sistema de Login';
      processLabel = 'Validar Credenciais';
      processIcon = '🔐';
    } else if (promptLower.includes('pagamento') || promptLower.includes('compra')) {
      title = 'Processo de Pagamento';
      processLabel = 'Processar Pagamento';
      processIcon = '💳';
    } else if (promptLower.includes('aprovação') || promptLower.includes('análise')) {
      title = 'Processo de Aprovação';
      processLabel = 'Analisar Solicitação';
      processIcon = '📋';
    } else if (promptLower.includes('cadastro') || promptLower.includes('registro')) {
      title = 'Sistema de Cadastro';
      processLabel = 'Validar Dados';
      processIcon = '📝';
    } else {
      // Tentar extrair palavras-chave do prompt para o título
      const words = prompt.trim().split(' ').filter(word => word.length > 3);
      if (words.length > 0) {
        const mainWord = words[0];
        title = `Processo de ${mainWord.charAt(0).toUpperCase() + mainWord.slice(1)}`;
        processLabel = `Processar ${mainWord}`;
      }
    }
    
    const minimalTemplate = {
      title,
      description: `Template mínimo baseado em: ${prompt.slice(0, 50)}${prompt.length > 50 ? '...' : ''}`,
      nodes: [
        {
          id: 'start',
          type: 'ellipse' as const,
          label: 'Início',
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: '#10b981',
            textColor: '#ffffff',
            icon: options.addIcons ? '🚀' : '',
            fontSize: 14
          },
          metadata: {
            category: 'start' as const,
            isInteractive: false,
            order: 1
          }
        },
        {
          id: 'process',
          type: 'square' as const,
          label: processLabel,
          position: { x: 400, y: 300 },
          style: {
            backgroundColor: '#3b82f6',
            textColor: '#ffffff',
            icon: options.addIcons ? processIcon : '',
            fontSize: 14
          },
          metadata: {
            category: 'process' as const,
            isInteractive: false,
            order: 2
          }
        },
        {
          id: 'end',
          type: 'ellipse' as const,
          label: 'Concluído',
          position: { x: 400, y: 500 },
          style: {
            backgroundColor: '#10b981',
            textColor: '#ffffff',
            icon: options.addIcons ? '✅' : '',
            fontSize: 14
          },
          metadata: {
            category: 'end' as const,
            isInteractive: false,
            order: 3
          }
        }
      ],
      edges: [
        {
          from: 'start',
          to: 'process',
          label: '',
          style: { animated: true, color: '#374151' }
        },
        {
          from: 'process',
          to: 'end',
          label: '',
          style: { animated: true, color: '#374151' }
        }
      ]
    };
    
    const result = FlowConverter.convertToReactFlow(minimalTemplate);
    console.log(`✅ Template mínimo contextual gerado: "${title}"`);
    return result;
  }

  /**
   * Testa conectividade com todos os componentes
   */
  static async testSystem(): Promise<{
    api: { success: boolean; error?: string };
    layout: { success: boolean; error?: string };
    converter: { success: boolean; error?: string };
    overall: boolean;
  }> {
    
    console.log('🧪 Testando sistema completo...');
    
    // Teste da API
    const apiTest = await APIClient.testConnection();
    
    // Teste do layout engine
    let layoutTest: { success: boolean; error?: string } = { success: true, error: undefined };
    try {
      const testNodes = [
        {
          id: 'test1',
          type: 'square' as const,
          label: 'Teste',
          position: { x: 100, y: 100 },
          style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '', fontSize: 14 },
          metadata: { category: 'process' as const, isInteractive: false }
        }
      ];
      const testEdges: any[] = [];
      
      LayoutEngine.organizeFlowLayout(testNodes, testEdges);
    } catch (error) {
      layoutTest = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro no layout engine'
      };
    }
    
    // Teste do converter
    let converterTest: { success: boolean; error?: string } = { success: true, error: undefined };
    try {
      const testData = {
        title: 'Teste',
        description: 'Teste do converter',
        nodes: [
          {
            id: 'test',
            type: 'square' as const,
            label: 'Teste',
            position: { x: 100, y: 100 },
            style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '', fontSize: 14 },
            metadata: { category: 'process' as const, isInteractive: false }
          }
        ],
        edges: []
      };
      
      FlowConverter.convertToReactFlow(testData);
    } catch (error) {
      converterTest = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro no converter'
      };
    }
    
    const overall = apiTest.success && layoutTest.success && converterTest.success;
    
    console.log('📋 Resultado dos testes:', {
      api: apiTest.success,
      layout: layoutTest.success,
      converter: converterTest.success,
      overall
    });
    
    return {
      api: apiTest,
      layout: layoutTest,
      converter: converterTest,
      overall
    };
  }

  /**
   * Analisa um prompt para dar sugestões de melhoria
   */
  static analyzePrompt(prompt: string): {
    score: number;
    suggestions: string[];
    estimatedComplexity: 'simple' | 'medium' | 'complex';
    detectedKeywords: string[];
  } {
    
    const suggestions: string[] = [];
    let score = 50; // Score base
    
    // Analisar tamanho
    if (prompt.length < 20) {
      suggestions.push('Prompt muito curto. Adicione mais detalhes sobre o processo.');
      score -= 20;
    } else if (prompt.length > 500) {
      suggestions.push('Prompt muito longo. Tente ser mais conciso.');
      score -= 10;
    } else {
      score += 10;
    }
    
    // Detectar palavras-chave de processo
    const processKeywords = ['processo', 'fluxo', 'sistema', 'validar', 'processar', 'verificar', 'analisar'];
    const detectedKeywords = processKeywords.filter(keyword => 
      prompt.toLowerCase().includes(keyword)
    );
    
    if (detectedKeywords.length > 0) {
      score += detectedKeywords.length * 5;
    } else {
      suggestions.push('Inclua palavras-chave como "processo", "validar", "verificar" para melhor contexto.');
    }
    
    // Detectar verbos de ação
    const actionVerbs = ['criar', 'gerar', 'enviar', 'calcular', 'aprovar', 'rejeitar'];
    const hasActionVerbs = actionVerbs.some(verb => prompt.toLowerCase().includes(verb));
    
    if (hasActionVerbs) {
      score += 15;
    } else {
      suggestions.push('Use verbos de ação para descrever as etapas (ex: "validar", "processar", "enviar").');
    }
    
    // Detectar estrutura sequencial
    const sequenceWords = ['primeiro', 'depois', 'então', 'finalmente', 'em seguida'];
    const hasSequence = sequenceWords.some(word => prompt.toLowerCase().includes(word));
    
    if (hasSequence) {
      score += 10;
    } else {
      suggestions.push('Use palavras que indiquem sequência: "primeiro", "depois", "então", "finalmente".');
    }
    
    // Estimar complexidade
    let estimatedComplexity: 'simple' | 'medium' | 'complex' = 'simple';
    const decisionWords = ['se', 'caso', 'decisão', 'aprovar', 'rejeitar', 'válido'];
    const hasDecisions = decisionWords.some(word => prompt.toLowerCase().includes(word));
    
    if (prompt.length > 200 && hasDecisions && detectedKeywords.length > 3) {
      estimatedComplexity = 'complex';
    } else if (prompt.length > 100 || hasDecisions || detectedKeywords.length > 1) {
      estimatedComplexity = 'medium';
    }
    
    // Limitar score
    score = Math.max(0, Math.min(100, score));
    
    return {
      score,
      suggestions,
      estimatedComplexity,
      detectedKeywords
    };
  }

  /**
   * Gera múltiplas variações de um fluxograma
   */
  static async generateVariations(
    prompt: string,
    baseOptions: GenerationOptions,
    variationCount: number = 3
  ): Promise<ReactFlowResult[]> {
    
    console.log(`🔄 Gerando ${variationCount} variações...`);
    
    const variations: ReactFlowResult[] = [];
    const optionVariations: GenerationOptions[] = [
      { ...baseOptions }, // Original
      { ...baseOptions, style: 'creative', useThematicColors: true },
      { ...baseOptions, complexity: 'complex', includeDecisions: true },
      { ...baseOptions, style: 'minimal', addIcons: false }
    ];
    
    for (let i = 0; i < Math.min(variationCount, optionVariations.length); i++) {
      try {
        const variation = await this.generateFallbackFlowchart(prompt, optionVariations[i]);
        variations.push({
          ...variation,
          title: `${variation.title} - Variação ${i + 1}`
        });
      } catch (error) {
        console.warn(`Falha ao gerar variação ${i + 1}:`, error);
      }
    }
    
    console.log(`✅ ${variations.length} variações geradas`);
    return variations;
  }

  /**
   * Valida e otimiza um fluxograma existente
   */
  static optimizeExistingFlowchart(
    nodes: import('reactflow').Node[], 
    edges: import('reactflow').Edge[],
    title: string = 'Fluxograma Otimizado'
  ): ReactFlowResult {
    
    console.log('🔧 Otimizando fluxograma existente...');
    
    try {
      // Converter nodes/edges do ReactFlow para formato AI temporariamente
      const aiNodes = nodes.map(node => ({
        id: node.data._aiNodeId || node.id,
        type: node.data.label as 'square' | 'circle' | 'ellipse' | 'triangle',
        label: node.data.text || 'Nó',
        position: node.position,
        style: {
          backgroundColor: node.data.backgroundColor || '#3b82f6',
          textColor: node.data.textColor || '#ffffff',
          icon: node.data.selectedIcon || '',
          fontSize: node.data.fontSize || 14
        },
        metadata: {
          category: node.data._aiCategory as 'start' | 'process' | 'decision' | 'end' | 'data' || 'process',
          isInteractive: node.data.isInteractive || false,
          order: node.data._aiOrder || 0
        }
      }));

      const aiEdges = edges.map(edge => ({
        from: nodes.find(n => n.id === edge.source)?.data._aiNodeId || edge.source,
        to: nodes.find(n => n.id === edge.target)?.data._aiNodeId || edge.target,
        label: edge.label as string || '',
        style: {
          animated: edge.animated !== false,
          color: edge.style?.stroke || '#374151'
        }
      }));

      // Aplicar novo layout
      const layoutResult = LayoutEngine.organizeFlowLayout(aiNodes, aiEdges);
      console.log(`🎯 Novo layout aplicado: ${layoutResult.layoutType}`);

      // Converter de volta para ReactFlow
      const optimizedResult = FlowConverter.convertToReactFlow({
        title,
        description: 'Fluxograma otimizado automaticamente',
        nodes: layoutResult.nodes,
        edges: aiEdges
      });

      console.log('✅ Fluxograma otimizado com sucesso!');
      return optimizedResult;

    } catch (error) {
      console.error('❌ Erro na otimização:', error);
      
      // Retornar original se otimização falhar
      return {
        nodes,
        edges,
        title
      };
    }
  }
}

// Função utilitária para uso simples
export async function generateAIFlowchart(
  prompt: string, 
  options: GenerationOptions,
  useFallback: boolean = true
): Promise<ReactFlowResult> {
  
  try {
    return await AIFlowchartService.generateFlowchart(prompt, options);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.warn('API falhou:', errorMessage);
    
    if (useFallback) {
      return await AIFlowchartService.generateFallbackFlowchart(prompt, options);
    } else {
      throw error;
    }
  }
}

// Exportar todos os tipos e componentes
export * from './ai/types';
export { APIClient } from './ai/apiClient';
export { FlowAnalyzer } from './ai/flowAnalyzer';
export { LayoutEngine } from './ai/layoutEngine';
export { TemplateGenerator } from './ai/templateGenerator';
export { FlowConverter } from './ai/flowConverter';