// services/aiService.ts - Orquestrador Otimizado com Redução de Pós-processamento

import type { GenerationOptions, ReactFlowResult, LayoutQualityAssessment, OptimizationConfig } from './ai/types';
import { APIClient } from './ai/apiClient';
import { FlowAnalyzer } from './ai/flowAnalyzer';
import { LayoutEngine } from './ai/layoutEngine';
import { TemplateGenerator } from './ai/templateGenerator';
import { FlowConverter } from './ai/flowConverter';

// ================== SISTEMA DE EVENTOS - ADICIONAR APÓS IMPORTS ==================
interface ProgressEvent {
  step: 'analysis' | 'generation' | 'quality' | 'optimization' | 'conversion' | 'error';
  status: 'started' | 'progress' | 'completed' | 'error';
  message: string;
  data?: any;
  timestamp: number;
  duration?: number;
}

interface ProgressCallback {
  (event: ProgressEvent): void;
}

/**
 * Serviço principal de geração de fluxogramas com IA
 * Otimizado para reduzir pós-processamento quando IA retorna layout final
 */
export class AIFlowchartService {

  // ================== PROPRIEDADES ESTÁTICAS PARA CAPTURA DE LOGS ==================
  private static progressCallback?: ProgressCallback;
  private static originalConsoleLog?: any;
  private static isCapturingLogs = false;

  // ================== MÉTODOS MODIFICADOS ==================
  static setProgressCallback(callback: ProgressCallback) {
    this.progressCallback = callback;
    this.startLogCapture(); // ADICIONAR esta linha
  }

  static removeProgressCallback() {
    this.progressCallback = undefined;
    this.stopLogCapture(); // ADICIONAR esta linha
  }

  private static emitProgress(
    step: ProgressEvent['step'], 
    status: ProgressEvent['status'], 
    message: string, 
    data?: any
  ) {
    if (this.progressCallback) {
      this.progressCallback({
        step, status, message, data, timestamp: Date.now()
      });
    }
    // MANTER console.log original para debug
    console.log(message, data || '');
  }

  static async generateFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    const startTime = Date.now();  // ADICIONAR esta linha - variável de tempo
    
    this.emitProgress('analysis', 'started', '🚀 Iniciando geração OTIMIZADA de fluxograma com IA...');
    console.log('📝 Prompt:', prompt);
    console.log('⚙️ Opções:', options);
    
    // ADICIONAR esta linha após os console.log de prompt e opções
    this.emitProgress('analysis', 'started', 'Analisando prompt e opções de geração...');
    
    try {
      // ADICIONAR esta linha
      this.emitProgress('generation', 'started', 'Comunicando com API DeepSeek...');
      // 1. Tentar gerar via API com layout final otimizado
      const aiResponse = await APIClient.generateWithRetry(prompt, options, 2);
      this.emitProgress('generation', 'completed', '✅ Resposta da API recebida');
      
      // ADICIONAR esta linha
      this.emitProgress('quality', 'started', 'Avaliando qualidade do layout...');
      // 2. NOVA LÓGICA: Verificar se IA retornou layout otimizado
      const layoutQuality = this.assessLayoutQuality(aiResponse.nodes);
      this.emitProgress('quality', 'completed', `📊 Qualidade do layout da IA: ${layoutQuality.score}/100`, layoutQuality);
      
      // ✅ CORREÇÃO: Modificar condição para considerar direção horizontal
      if (layoutQuality.score >= 85 && layoutQuality.isOptimal && options.direction !== 'horizontal') {
        this.emitProgress('optimization', 'completed', '🎯 Layout da IA está EXCELENTE - PULANDO pós-processamento!', { skipped: true });
        
        // ADICIONAR esta linha
        this.emitProgress('conversion', 'started', 'Convertendo para formato ReactFlow...');
        // Conversão direta para ReactFlow (etapa mínima necessária)
        const conversionResult = FlowConverter.convertWithValidation(aiResponse);
        
        if (!conversionResult.result) {
          throw new Error(`Falha na conversão: ${conversionResult.validation.errors.join(', ')}`);
        }
        
        // Estatísticas rápidas
        const stats = this.generateQuickStats(conversionResult.result);
        console.log('📊 Estatísticas rápidas:', stats);
        
        const optimizedResult: ReactFlowResult = {
          ...conversionResult.result,
          metadata: {
            layoutType: 'ai_optimized',
            processed: false, // Indica que não foi pós-processado
            aiQualityScore: layoutQuality.score,
            generationStats: stats,
            prompt: prompt.slice(0, 100),
            options: options,
            processingTime: 'fast' // Indica geração rápida
          }
        };
        
        this.emitProgress('conversion', 'completed', '🚀 Fluxograma gerado RAPIDAMENTE - layout direto da IA!');

        // ✅ ADICIONAR estas linhas:
        // Aguardar um pouco para garantir que todos os logs sejam processados
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final ANTES do return:
        this.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: optimizedResult.nodes.length,
            edgeCount: optimizedResult.edges.length,
            generationType: 'api_success'
          }
        });

        // ✅ Aguardar mais um pouco para garantir que o evento seja processado
        await new Promise(resolve => setTimeout(resolve, 200));
        
        return optimizedResult;
      } else if (options.direction === 'horizontal') {
        // ✅ ADICIONADO: Log explicativo para horizontal
        console.log(`📐 Layout horizontal solicitado - forçando pós-processamento mesmo com qualidade ${layoutQuality.score}/100`);
        this.emitProgress('optimization', 'started', `📐 Layout horizontal detectado - aplicando pós-processamento obrigatório`);
        
        const result = await this.processWithFullOptimization(aiResponse, prompt, options);
        
        // ✅ ADICIONAR antes do return result:
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final para horizontal:
        this.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: result.nodes.length,
            edgeCount: result.edges.length,
            generationType: 'horizontal_forced'
          }
        });

        await new Promise(resolve => setTimeout(resolve, 200));
        
        return result;
      } else {
        console.log(`⚠️ Layout da IA precisa de otimização (${layoutQuality.score}/100) - aplicando pós-processamento...`);
        const result = await this.processWithFullOptimization(aiResponse, prompt, options);
        
        // ✅ ADICIONAR antes do return result:
        await new Promise(resolve => setTimeout(resolve, 300));

        // ADICIONAR evento final para path de otimização:
        this.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: layoutQuality.score,
            nodeCount: result.nodes.length,
            edgeCount: result.edges.length,
            generationType: 'api_optimized'
          }
        });

        await new Promise(resolve => setTimeout(resolve, 200));
        
        return result;
      }

    } catch (error) {
      console.error('❌ Erro na geração otimizada:', error);
      console.log('🔄 Tentando fallback com pós-processamento completo...');
      
      try {
        const fallbackResult = await this.generateFallbackFlowchart(prompt, options, startTime);
        
        // ADICIONAR evento final para fallback:
        this.emitProgress('conversion', 'completed', '✅ Geração concluída com sucesso!', {
          finalStats: {
            totalTime: Date.now() - startTime,
            qualityScore: 'N/A',
            nodeCount: fallbackResult.nodes.length,
            edgeCount: fallbackResult.edges.length,
            generationType: 'fallback'
          }
        });
        
        return fallbackResult;
      } catch (fallbackError) {
        // ADICIONAR evento de erro final:
        this.emitProgress('error', 'error', '❌ Falha completa na geração', {
          finalStats: {
            totalTime: Date.now() - startTime,
            generationType: 'error'
          }
        });
        
        throw new Error(`Falha completa na geração: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      }
    }
  }
  
  /**
   * Avalia qualidade do layout retornado pela IA
   */
  private static assessLayoutQuality(nodes: any[]): LayoutQualityAssessment {
    const issues: string[] = [];
    let score = 100;
    
    if (nodes.length < 2) return { score: 100, issues: [], isOptimal: true };
    
    // 1. Verificar espaçamento mínimo
    let minDistance = Infinity;
    let overlapCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        const distance = Math.sqrt(
          Math.pow(nodeA.position.x - nodeB.position.x, 2) + 
          Math.pow(nodeA.position.y - nodeB.position.y, 2)
        );
        
        minDistance = Math.min(minDistance, distance);
        
        if (distance < 150) {
          overlapCount++;
          score -= 20;
          issues.push(`Sobreposição crítica: ${nodeA.id} ↔ ${nodeB.id} (${Math.round(distance)}px)`);
        } else if (distance < 200) {
          score -= 10;
          issues.push(`Espaçamento insuficiente: ${nodeA.id} ↔ ${nodeB.id} (${Math.round(distance)}px)`);
        } else if (distance < 250) {
          score -= 5;
        }
      }
    }
    
    // 2. Verificar centralização
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    if (Math.abs(avgX - 400) > 100) {
      issues.push(`Fluxo descentrado: média X = ${Math.round(avgX)}px`);
      score -= 15;
    } else if (Math.abs(avgX - 400) > 50) {
      score -= 5;
    }
    
    // 3. Verificar progressão vertical
    const yPositions = nodes.map(n => n.position.y).sort((a, b) => a - b);
    let inconsistentSpacing = 0;
    
    for (let i = 1; i < yPositions.length; i++) {
      const spacing = yPositions[i] - yPositions[i-1];
      if (spacing < 100) {
        inconsistentSpacing++;
      }
    }
    
    if (inconsistentSpacing > 0) {
      issues.push(`${inconsistentSpacing} níveis com espaçamento vertical insuficiente`);
      score -= inconsistentSpacing * 10;
    }
    
    // 4. Bonus por bom espaçamento
    if (minDistance >= 250) {
      score += 10;
    }
    
    const finalScore = Math.max(0, Math.min(100, score));
    
    return { 
      score: finalScore, 
      issues,
      isOptimal: finalScore >= 85
    };
  }
  
  /**
   * Processa com otimização completa quando necessário
   * ✅ VERIFICADO: options.direction está sendo passado corretamente
   */
  private static async processWithFullOptimization(
    aiResponse: any, 
    prompt: string, 
    options: GenerationOptions
  ): Promise<ReactFlowResult> {
    
    console.log('🔧 Aplicando pós-processamento completo...');
    
    // ✅ VERIFICADO: direction está sendo passado corretamente
    const layoutResult = LayoutEngine.organizeFlowLayout(
      aiResponse.nodes, 
      aiResponse.edges, 
      options.direction || 'vertical'
    );
    console.log(`🎯 Layout aplicado: ${layoutResult.layoutType}`, layoutResult.metrics);
    
    // Otimizar posições
    const optimizedNodes = LayoutEngine.optimizePositions(
      layoutResult.nodes, 
      aiResponse.edges || []
    );
    
    // Validar layout
    const layoutValidation = LayoutEngine.validateLayout(optimizedNodes);
    if (!layoutValidation.isValid) {
      console.warn('⚠️ Problemas no layout:', layoutValidation.issues);
    }
    
    // Converter para formato ReactFlow
    const conversionResult = FlowConverter.convertWithValidation({
      ...aiResponse,
      nodes: optimizedNodes
    });
    
    if (!conversionResult.result) {
      throw new Error(`Falha na conversão: ${conversionResult.validation.errors.join(', ')}`);
    }
    
    // Gerar estatísticas completas
    const stats = FlowConverter.generateStats(conversionResult.result);
    console.log('📊 Estatísticas completas:', stats);
    
    const enhancedResult: ReactFlowResult = {
      ...conversionResult.result,
      metadata: {
        layoutType: layoutResult.layoutType,
        processed: true, // Indica que foi pós-processado
        layoutMetrics: layoutResult.metrics,
        generationStats: stats,
        prompt: prompt.slice(0, 100),
        options: options,
        processingTime: 'full' // Indica processamento completo
      }
    };
    
    console.log('🎉 Fluxograma gerado com pós-processamento completo!');
    return enhancedResult;
  }
  
  /**
   * Gera estatísticas rápidas para layouts diretos da IA
   */
  private static generateQuickStats(flowData: ReactFlowResult): any {
    return {
      nodeCount: flowData.nodes.length,
      edgeCount: flowData.edges.length,
      hasDecisions: flowData.nodes.some(n => n.type === 'triangle'),
      generationMode: 'ai_direct',
      processingSteps: 'minimal'
    };
  }

  /**
   * Gera fluxograma fallback com otimização local
   * MODIFICADO: Adicionar parâmetro startTime
   */
  static async generateFallbackFlowchart(
    prompt: string, 
    options: GenerationOptions,
    startTime?: number
  ): Promise<ReactFlowResult> {
    
    const fallbackStartTime = startTime || Date.now();
    console.log('🔄 Iniciando geração fallback local...');
    
    try {
      // Usar resposta mock otimizada
      const mockResponse = APIClient.generateMockResponse(prompt, options);
      
      // Aplicar pós-processamento mínimo necessário
      const layoutResult = LayoutEngine.organizeFlowLayout(
        mockResponse.nodes, 
        mockResponse.edges, 
        options.direction || 'vertical'
      );
      
      // Conversão para ReactFlow
      const conversionResult = FlowConverter.convertWithValidation({
        ...mockResponse,
        nodes: layoutResult.nodes
      });
      
      if (!conversionResult.result) {
        throw new Error('Falha na conversão do fallback');
      }
      
      const fallbackResult: ReactFlowResult = {
        ...conversionResult.result,
        title: `${conversionResult.result.title} (Local)`,
        metadata: {
          layoutType: 'fallback_local',
          processed: true,
          generationMode: 'local_fallback',
          prompt: prompt.slice(0, 100),
          options: options
        }
      };
      
      console.log('✅ Fluxograma fallback gerado com sucesso!');

      // ✅ ADICIONAR estas linhas:
      await new Promise(resolve => setTimeout(resolve, 300));

      // ADICIONAR evento final no fallback:
      this.emitProgress('conversion', 'completed', '✅ Geração fallback concluída!', {
        finalStats: {
          totalTime: Date.now() - fallbackStartTime,
          generationType: 'fallback',
          nodeCount: fallbackResult.nodes.length,
          edgeCount: fallbackResult.edges.length
        }
      });

      await new Promise(resolve => setTimeout(resolve, 200));
      
      return fallbackResult;
      
    } catch (error) {
      console.error('❌ Erro no fallback:', error);
      
      // Último recurso: template básico
      return this.generateBasicTemplate(prompt, options);
    }
  }
  
  /**
   * Gera template básico como último recurso
   */
  private static generateBasicTemplate(prompt: string, options: GenerationOptions): ReactFlowResult {
    console.log('🆘 Gerando template básico de emergência...');
    
    return {
      nodes: [
        {
          id: 'start',
          type: 'input',
          position: { x: 400, y: 100 },
          data: { label: 'Início' }
        },
        {
          id: 'process',
          type: 'default',
          position: { x: 400, y: 400 },
          data: { label: 'Processo Principal' }
        },
        {
          id: 'end',
          type: 'output',
          position: { x: 400, y: 700 },
          data: { label: 'Fim' }
        }
      ],
      edges: [
        { id: 'e1', source: 'start', target: 'process' },
        { id: 'e2', source: 'process', target: 'end' }
      ],
      title: 'Fluxograma Básico',
      metadata: {
        layoutType: 'emergency_template',
        processed: false,
        generationMode: 'emergency'
      }
    };
  }

  // ================== NOVOS MÉTODOS PRIVADOS PARA CAPTURA DE LOGS ==================
  
  /**
   * Inicia a captura de todos os console.log durante a geração
   */
  private static startLogCapture() {
    if (this.isCapturingLogs) return;
    
    this.isCapturingLogs = true;
    this.originalConsoleLog = console.log;
    
    // Interceptar console.log para capturar todos os logs
    console.log = (...args: any[]) => {
      // Chamar o console.log original
      this.originalConsoleLog?.(...args);
      
      // Se há callback ativo, enviar o log para a tela de loading
      if (this.progressCallback) {
        const message = args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ');
        
        // Filtrar mensagens muito técnicas ou redundantes
        const filteredMessage = this.filterLogMessage(message);
        if (filteredMessage) {
          this.progressCallback({
            step: this.getCurrentStep(filteredMessage),
            status: 'progress',
            message: filteredMessage,
            timestamp: Date.now()
          });
        }
      }
    };
  }

  /**
   * Para a captura de logs e restaura o console.log original
   */
  private static stopLogCapture() {
    if (!this.isCapturingLogs) return;
    
    this.isCapturingLogs = false;
    if (this.originalConsoleLog) {
      console.log = this.originalConsoleLog;
      this.originalConsoleLog = undefined;
    }
  }

  /**
   * Filtra e melhora mensagens de log para exibição na tela
   * MODIFICADO: Incluir logs finais e melhorar captura
   */
  private static filterLogMessage(message: string): string | null {
    // ADICIONAR: Sempre mostrar mensagens de conclusão
    if (message.includes('Geração concluída') || message.includes('concluída!') || message.includes('Geração fallback concluída')) {
      return message; // Sempre mostrar mensagens de conclusão
    }

    // MODIFICADO: Não filtrar logs que contenham emojis de sucesso
    if (message.includes('✅') || message.includes('🚀') || message.includes('🎯') || message.includes('📐')) {
      return message; // Sempre mostrar logs com emojis de sucesso
    }

    // Pular logs muito técnicos ou internos
    if (message.includes('TypeScript') || 
        message.includes('webpack') ||
        message.includes('HMR') ||
        message.includes('React DevTools') ||
        message.length > 500) {
      return null;
    }

    // Melhorar mensagens específicas para serem mais claras
    const improvements: Record<string, string> = {
      'Analisando prompt e opções de geração...': '🔍 Analisando prompt e opções de geração...',
      'Comunicando com API DeepSeek...': '🤖 Comunicando com API DeepSeek...',
      'Resposta da API recebida': '✅ Resposta da API recebida com sucesso',
      'Avaliando qualidade do layout...': '📊 Avaliando qualidade do layout gerado...',
      'Convertendo para formato ReactFlow...': '🔄 Convertendo para formato ReactFlow...',
      'Layout da IA está bem otimizado!': '✅ Layout da IA está bem otimizado!',
      'Layout da IA está EXCELENTE': '🎯 Layout da IA está EXCELENTE - Prosseguindo sem otimizações',
      'Fluxograma gerado RAPIDAMENTE': '🚀 Fluxograma gerado com sucesso!',
      'Layout horizontal solicitado': '📐 Layout horizontal detectado - aplicando orientação especial'
    };

    // Aplicar melhorias nas mensagens
    for (const [original, improved] of Object.entries(improvements)) {
      if (message.includes(original)) {
        return improved;
      }
    }

    // Melhorar logs de tentativas da API
    if (message.includes('Tentativa') && message.includes('Solicitando layout final')) {
      const match = message.match(/Tentativa (\d+)\/(\d+)/);
      if (match) {
        return `🔄 Tentativa ${match[1]} de ${match[2]} - Gerando layout otimizado...`;
      }
    }

    // Melhorar logs de qualidade
    if (message.includes('Qualidade do layout:')) {
      const scoreMatch = message.match(/(\d+)\/100/);
      if (scoreMatch) {
        const score = parseInt(scoreMatch[1]);
        const emoji = score >= 85 ? '🎯' : score >= 70 ? '📊' : '⚠️';
        return `${emoji} Qualidade do layout avaliada: ${score}/100`;
      }
    }

    return message;
  }

  /**
   * Determina o step atual baseado na mensagem de log
   */
  private static getCurrentStep(message: string): ProgressEvent['step'] {
    if (message.includes('Analisando prompt') || message.includes('🔍')) {
      return 'analysis';
    }
    if (message.includes('API') || message.includes('🤖') || message.includes('Tentativa')) {
      return 'generation';
    }
    if (message.includes('qualidade') || message.includes('📊') || message.includes('🎯')) {
      return 'quality';
    }
    if (message.includes('otimização') || message.includes('🔧') || message.includes('posicionamento') || message.includes('📐')) {
      return 'optimization';
    }
    if (message.includes('Convertendo') || message.includes('🔄') || message.includes('ReactFlow')) {
      return 'conversion';
    }
    return 'generation'; // fallback
  }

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

  /**
   * Gera múltiplas variações com otimização de velocidade
   */
  static async generateVariations(
    prompt: string,
    baseOptions: GenerationOptions,
    variationCount: number = 3
  ): Promise<ReactFlowResult[]> {
    
    console.log(`🔄 Gerando ${variationCount} variações com otimização...`);
    
    const variations: ReactFlowResult[] = [];
    const optionVariations: GenerationOptions[] = [
      { ...baseOptions }, // Original
      { ...baseOptions, style: 'creative', useThematicColors: true },
      { ...baseOptions, complexity: 'simple', includeDecisions: false } // Versão simplificada para velocidade
    ];
    
    // Gerar variações em paralelo para maior velocidade
    const promises = optionVariations.slice(0, variationCount).map(async (options, index) => {
      try {
        console.log(`🎨 Gerando variação ${index + 1}...`);
        return await this.generateFlowchart(prompt, options);
      } catch (error) {
        console.warn(`⚠️ Falha na variação ${index + 1}:`, error);
        return null;
      }
    });
    
    const results = await Promise.allSettled(promises);
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) {
        const variation = {
          ...result.value,
          title: `${result.value.title} - Variação ${index + 1}`
        };
        variations.push(variation);
      }
    });
    
    console.log(`✅ ${variations.length} variações geradas com sucesso!`);
    return variations;
  }

  /**
   * Método utilitário para testar diferentes configurações de layout
   */
  static async testLayoutConfigurations(
    prompt: string,
    baseOptions: GenerationOptions
  ): Promise<{
    vertical: ReactFlowResult;
    horizontal: ReactFlowResult;
    performance: {
      verticalTime: number;
      horizontalTime: number;
      comparison: string;
    };
  }> {
    console.log('🧪 Testando configurações de layout (vertical vs horizontal)...');
    
    // Testar layout vertical
    const verticalStart = Date.now();
    const verticalResult = await this.generateFlowchart(prompt, {
      ...baseOptions,
      direction: 'vertical'
    });
    const verticalTime = Date.now() - verticalStart;
    
    // Testar layout horizontal
    const horizontalStart = Date.now();
    const horizontalResult = await this.generateFlowchart(prompt, {
      ...baseOptions,
      direction: 'horizontal'
    });
    const horizontalTime = Date.now() - horizontalStart;
    
    // Análise de performance
    const timeDiff = Math.abs(horizontalTime - verticalTime);
    let comparison = '';
    if (timeDiff < 100) {
      comparison = 'Tempos similares';
    } else if (horizontalTime > verticalTime) {
      comparison = `Horizontal ${Math.round((horizontalTime - verticalTime) / 1000 * 100) / 100}s mais lento`;
    } else {
      comparison = `Vertical ${Math.round((verticalTime - horizontalTime) / 1000 * 100) / 100}s mais lento`;
    }
    
    console.log(`📊 Teste concluído - Vertical: ${verticalTime}ms, Horizontal: ${horizontalTime}ms`);
    
    return {
      vertical: verticalResult,
      horizontal: horizontalResult,
      performance: {
        verticalTime,
        horizontalTime,
        comparison
      }
    };
  }

  /**
   * Método para diagnóstico de problemas de layout
   */
  static diagnoseLayoutIssues(nodes: any[]): {
    issues: string[];
    recommendations: string[];
    severity: 'low' | 'medium' | 'high';
    autoFixable: boolean;
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let severity: 'low' | 'medium' | 'high' = 'low';
    let autoFixable = true;
    
    if (nodes.length === 0) {
      issues.push('Nenhum nó encontrado');
      recommendations.push('Verificar se a IA retornou dados válidos');
      severity = 'high';
      autoFixable = false;
      return { issues, recommendations, severity, autoFixable };
    }
    
    // Verificar sobreposições
    let overlapCount = 0;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const distance = Math.sqrt(
          Math.pow(nodes[i].position.x - nodes[j].position.x, 2) + 
          Math.pow(nodes[i].position.y - nodes[j].position.y, 2)
        );
        if (distance < 150) {
          overlapCount++;
        }
      }
    }
    
    if (overlapCount > 0) {
      issues.push(`${overlapCount} sobreposições detectadas`);
      recommendations.push('Aplicar pós-processamento para resolver sobreposições');
      if (overlapCount > 3) {
        severity = 'high';
      } else if (overlapCount > 1) {
        severity = 'medium';
      }
    }
    
    // Verificar centralização
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    if (Math.abs(avgX - 400) > 150) {
      issues.push(`Fluxo descentrado (centro em ${Math.round(avgX)}px)`);
      recommendations.push('Aplicar centralização automática');
      if (severity === 'low') severity = 'medium';
    }
    
    // Verificar espaçamento vertical
    const yPositions = nodes.map(n => n.position.y).sort((a, b) => a - b);
    let badSpacing = 0;
    for (let i = 1; i < yPositions.length; i++) {
      if (yPositions[i] - yPositions[i-1] < 100) {
        badSpacing++;
      }
    }
    
    if (badSpacing > 0) {
      issues.push(`${badSpacing} problemas de espaçamento vertical`);
      recommendations.push('Aplicar espaçamento vertical consistente');
      if (severity === 'low') severity = 'medium';
    }
    
    return { issues, recommendations, severity, autoFixable };
  }

  /**
   * Método para obter estatísticas detalhadas do serviço
   */
  static getServiceStatistics(): {
    totalGenerations: number;
    successRate: number;
    averageTime: number;
    layoutDistribution: Record<string, number>;
    optimizationStats: {
      directFromAI: number;
      withPostProcessing: number;
      fallbackUsed: number;
    };
  } {
    // Esta implementação seria expandida com métricas reais em produção
    return {
      totalGenerations: 0,
      successRate: 0,
      averageTime: 0,
      layoutDistribution: {
        vertical: 0,
        horizontal: 0,
        auto: 0
      },
      optimizationStats: {
        directFromAI: 0,
        withPostProcessing: 0,
        fallbackUsed: 0
      }
    };
  }
}

// Função utilitária para uso simples com otimização automática
export async function generateAIFlowchart(
  prompt: string, 
  options: GenerationOptions,
  useFallback: boolean = true
): Promise<ReactFlowResult> {
  
  try {
    return await AIFlowchartService.generateFlowchart(prompt, options);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.warn('Geração otimizada falhou:', errorMessage);
    
    if (useFallback) {
      return await AIFlowchartService.generateFallbackFlowchart(prompt, options);
    } else {
      throw error;
    }
  }
}

// Função utilitária específica para layouts horizontais
export async function generateHorizontalFlowchart(
  prompt: string, 
  options: Omit<GenerationOptions, 'direction'>
): Promise<ReactFlowResult> {
  console.log('📐 Gerando fluxograma com layout horizontal garantido...');
  
  const horizontalOptions: GenerationOptions = {
    ...options,
    direction: 'horizontal'
  };
  
  return await AIFlowchartService.generateFlowchart(prompt, horizontalOptions);
}

// Função utilitária para geração rápida com otimizações
export async function generateQuickFlowchart(
  prompt: string,
  options: Partial<GenerationOptions> = {}
): Promise<ReactFlowResult> {
  console.log('⚡ Gerando fluxograma com otimizações de velocidade...');
  
  const optimizedOptions: GenerationOptions = {
    complexity: 'simple',
    includeDecisions: false,
    detectLoops: false,
    useThematicColors: false,
    addIcons: false,
    style: 'professional',
    direction: 'vertical',
    ...options
  };
  
  return await AIFlowchartService.generateFlowchart(prompt, optimizedOptions);
}

// Função utilitária para análise de prompt antes da geração
export function analyzePromptBeforeGeneration(prompt: string): {
  isOptimal: boolean;
  suggestions: string[];
  estimatedTime: string;
  recommendedOptions: Partial<GenerationOptions>;
} {
  const analysis = AIFlowchartService.analyzePrompt(prompt);
  
  const recommendedOptions: Partial<GenerationOptions> = {
    complexity: analysis.estimatedComplexity,
    includeDecisions: analysis.detectedKeywords.some(k => 
      ['decisão', 'validar', 'aprovar', 'rejeitar'].includes(k)
    )
  };
  
  let estimatedTime = 'rápida (2-5s)';
  if (analysis.estimatedComplexity === 'medium') {
    estimatedTime = 'média (5-10s)';
  } else if (analysis.estimatedComplexity === 'complex') {
    estimatedTime = 'lenta (10-20s)';
  }
  
  return {
    isOptimal: analysis.score >= 70,
    suggestions: analysis.suggestions,
    estimatedTime,
    recommendedOptions
  };
}

// Exportar todos os tipos e componentes
export * from './ai/types';
export { APIClient } from './ai/apiClient';
export { FlowAnalyzer } from './ai/flowAnalyzer';
export { LayoutEngine } from './ai/layoutEngine';
export { TemplateGenerator } from './ai/templateGenerator';
export { FlowConverter } from './ai/flowConverter';