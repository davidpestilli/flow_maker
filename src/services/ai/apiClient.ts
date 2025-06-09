// services/ai/apiClient.ts - Cliente para API DeepSeek com Layout Otimizado

import type { GenerationOptions, AIFlowchartResponse } from './types';
import { AI_CONFIG } from './types';

/**
 * Cliente para comunicação com a API DeepSeek
 * Inclui diretrizes de layout otimizado baseadas em melhores práticas
 */
export class APIClient {
  
  /**
   * Constrói prompt otimizado com diretrizes de layout baseadas no documento
   */
  static buildOptimizedPrompt(prompt: string, options: GenerationOptions): string {
    const systemPrompt = `Você é um especialista em criar fluxogramas profissionais com LAYOUT OTIMIZADO e SEQUÊNCIA LÓGICA CLARA.

RETORNE APENAS JSON VÁLIDO seguindo esta estrutura EXATA:

{
  "title": "Nome do fluxograma",
  "description": "Breve descrição",
  "nodes": [
    {
      "id": "id_unico",
      "type": "square|circle|ellipse|triangle",
      "label": "Texto do nó",
      "position": {"x": 400, "y": 100},
      "style": {
        "backgroundColor": "#3b82f6",
        "textColor": "#ffffff",
        "icon": "🚀",
        "fontSize": 14
      },
      "metadata": {
        "category": "start|process|decision|end|data",
        "isInteractive": false,
        "order": 1
      }
    }
  ],
  "edges": [
    {
      "from": "id_origem",
      "to": "id_destino", 
      "label": "texto_opcional",
      "style": {
        "animated": true,
        "color": "#374151"
      }
    }
  ]
}

DIRETRIZES CRÍTICAS DE LAYOUT OTIMIZADO:

1. ESPAÇAMENTO OBRIGATÓRIO:
   - DISTÂNCIA MÍNIMA: 200px entre nós adjacentes
   - DISTÂNCIA RECOMENDADA: 250px para melhor legibilidade  
   - DISTÂNCIA ÓTIMA: 300px para máxima clareza visual
   - EVITE: Nós sobrepostos ou muito próximos

2. ORGANIZAÇÃO HIERÁRQUICA VERTICAL:
   - Organize nós em NÍVEIS CLARAMENTE DEFINIDOS
   - Separação vertical CONSISTENTE de 250-300px entre níveis
   - Nós do mesmo nível devem estar ALINHADOS HORIZONTALMENTE

3. POSICIONAMENTO OTIMIZADO POR COORDENADAS:
   - Centro de referência: X = 400 (sempre centralizar fluxo)
   - Coordenadas por nível:
     • Nível 1 (início): Y = 100
     • Nível 2 (primeiro processo): Y = 350  
     • Nível 3 (decisões/processos): Y = 600
     • Nível 4 (processos finais): Y = 850
     • Nível 5 (fim): Y = 1100

4. DISTRIBUIÇÃO HORIZONTAL EQUILIBRADA:
   - Nó único: X = 400 (centralizado)
   - Dois nós no mesmo nível: X = 200, 600
   - Três nós no mesmo nível: X = 200, 400, 600
   - Sempre centrar em relação ao canvas

5. POSICIONAMENTO POR TIPO DE NÓ:
   - start (ellipse verde): x: 400, y: 100 (topo centralizado)
   - process (square azul): espaçamento 250px vertical entre níveis
   - decision (triangle amarelo): espaço extra 300px para ramificações
   - end (ellipse verde): base do fluxo, centralizado

6. CONEXÕES OTIMIZADAS:
   - PREFIRA: Conexões em linha reta (vertical/horizontal)
   - SEGUNDA OPÇÃO: Conexões em L com UMA CURVA APENAS
   - EVITE: Múltiplas curvas ou linhas horizontais após curvas

EXEMPLOS DE COORDENADAS OTIMIZADAS:

Fluxo Linear (3 nós):
- Início: {"x": 400, "y": 100}
- Processo: {"x": 400, "y": 350}  
- Fim: {"x": 400, "y": 600}

Fluxo com Decisão (5 nós):
- Início: {"x": 400, "y": 100}
- Processo: {"x": 400, "y": 350}
- Decisão: {"x": 400, "y": 600}
- Resultado A: {"x": 200, "y": 850}
- Resultado B: {"x": 600, "y": 850}

REGRAS DE SEQUÊNCIA LÓGICA:

1. ORDEM CRONOLÓGICA:
   - Sempre comece com um nó "start" (ellipse, verde #10b981)
   - Processos em ordem sequencial (square, azul #3b82f6)
   - Decisões quando necessário (triangle, amarelo #f59e0b)
   - Termine com nó "end" (ellipse, verde #10b981)

2. ESTRUTURA DE FLUXO:
   - Cada nó deve ter um número de ordem lógica no metadata.order
   - Conexões devem seguir a sequência lógica sem "pulos"
   - Use coordenadas que refletem a hierarquia visual

3. CATEGORIZAÇÃO E CORES:
   - start: Verde #10b981 (círculo/elipse)
   - process: Azul #3b82f6 (quadrado/retângulo)
   - decision: Amarelo #f59e0b (triângulo)
   - end: Verde #10b981 (círculo/elipse)

4. NOMEAÇÃO CLARA:
   - Use verbos de ação: "Validar", "Processar", "Enviar"
   - Seja específico: "Validar CPF" em vez de "Validar"
   - Decisões como pergunta: "CPF válido?"

5. CONFIGURAÇÕES ESPECÍFICAS:
   - ${options.addIcons ? 'Inclua ícones apropriados para cada tipo de nó' : 'Não use ícones'}
   - ${options.includeDecisions ? 'Inclua nós de decisão com espaçamento de 300px para ramificações' : 'Minimize nós de decisão'}
   - Complexidade: ${options.complexity === 'simple' ? 'máximo 5 elementos com espaçamento ótimo' : options.complexity === 'medium' ? '5-15 elementos distribuídos equilibradamente' : '15+ elementos com layout hierárquico claro'}

VALIDAÇÃO DE LAYOUT:
- ✅ Verificar se distância entre nós é >= 200px
- ✅ Confirmar alinhamento horizontal dos mesmos níveis
- ✅ Garantir centralização do fluxo (média X próxima de 400)
- ✅ Validar progressão Y crescente conforme hierarquia

IMPORTANTE: 
- Use EXATAMENTE as coordenadas sugeridas para máxima legibilidade
- Priorize ESPAÇAMENTO ADEQUADO sobre compactação
- Mantenha CONSISTÊNCIA na separação vertical entre níveis
- CENTRALIZE o fluxo usando X=400 como referência`;

    const userPrompt = `Crie um fluxograma com layout otimizado e sequência lógica clara para: ${prompt}

REQUISITOS ESPECÍFICOS:
- Aplicar espaçamento mínimo de 200px entre nós
- Usar coordenadas otimizadas sugeridas acima
- Centralizar fluxo em X=400
- Organizar hierarquicamente com espaçamento vertical consistente
- Garantir que cada etapa leva naturalmente à próxima

Retorne APENAS o JSON com as coordenadas otimizadas.`;

    return `${systemPrompt}\n\nUsuário: ${userPrompt}`;
  }
  
  /**
   * Chama a API DeepSeek
   */
  static async callDeepSeekAPI(prompt: string): Promise<string> {
    const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

    if (!API_KEY) {
      throw new Error('VITE_DEEPSEEK_API_KEY não configurada');
    }

    try {
      const response = await fetch(AI_CONFIG.API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: AI_CONFIG.MODEL,
          temperature: AI_CONFIG.DEFAULT_TEMPERATURE,
          max_tokens: AI_CONFIG.DEFAULT_MAX_TOKENS,
          messages: [
            { 
              role: "system", 
              content: "Você é um especialista em criar fluxogramas profissionais com layout otimizado. Retorne APENAS JSON válido conforme especificado, aplicando as diretrizes de espaçamento e posicionamento."
            },
            { 
              role: "user", 
              content: prompt 
            }
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `Erro ${response.status}: ${
            errorData.error?.message || response.statusText
          }`
        );
      }

      const data = await response.json();
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error("Resposta da API em formato inesperado");
      }

      return data.choices[0].message.content.trim();
      
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Erro na chamada da API: ${error}`);
    }
  }
  
  /**
   * Valida resposta da IA com verificação de layout
   */
  static validateAIResponse(response: string): AIFlowchartResponse {
    try {
      // Tentar extrair JSON da resposta
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : response;
      
      const data = JSON.parse(jsonString);
      
      // Validar estrutura básica
      if (!data.title || !data.nodes || !Array.isArray(data.nodes)) {
        throw new Error('Estrutura JSON inválida: faltam campos obrigatórios');
      }
      
      // Validar posições dos nós para layout otimizado
      const layoutValidation = this.validateLayoutPositions(data.nodes);
      if (!layoutValidation.isValid) {
        console.warn('⚠️ Layout gerado não está otimizado:', layoutValidation.issues);
        // Não bloquear, mas registrar problemas
      }
      
      return {
        title: data.title,
        description: data.description || '',
        nodes: data.nodes,
        edges: data.edges || []
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      throw new Error(`JSON inválido: ${errorMessage}`);
    }
  }
  
  /**
   * Valida se as posições seguem as diretrizes de layout otimizado
   */
  private static validateLayoutPositions(nodes: any[]): {
    isValid: boolean;
    issues: string[];
    score: number;
  } {
    const issues: string[] = [];
    let score = 100;
    
    // Verificar espaçamento mínimo de 200px
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        if (!nodeA.position || !nodeB.position) continue;
        
        const distance = Math.sqrt(
          Math.pow(nodeA.position.x - nodeB.position.x, 2) + 
          Math.pow(nodeA.position.y - nodeB.position.y, 2)
        );
        
        if (distance < 200) {
          issues.push(`Nós ${nodeA.id} e ${nodeB.id} estão muito próximos (${Math.round(distance)}px < 200px)`);
          score -= 20;
        }
      }
    }
    
    // Verificar centralização (média X próxima de 400)
    const avgX = nodes.reduce((sum, node) => sum + (node.position?.x || 400), 0) / nodes.length;
    if (Math.abs(avgX - 400) > 100) {
      issues.push(`Fluxo não está centralizado (média X: ${Math.round(avgX)}, deveria ser próximo de 400)`);
      score -= 15;
    }
    
    // Verificar coordenadas Y recomendadas
    const expectedYLevels = [100, 350, 600, 850, 1100];
    nodes.forEach((node) => {
      if (!node.position) return;
      
      const closestExpectedY = expectedYLevels.reduce((closest, level) => 
        Math.abs(level - node.position.y) < Math.abs(closest - node.position.y) ? level : closest
      );
      
      const yDeviation = Math.abs(node.position.y - closestExpectedY);
      if (yDeviation > 50) {
        issues.push(`Nó ${node.id} fora das coordenadas Y recomendadas (Y: ${node.position.y}, mais próximo: ${closestExpectedY})`);
        score -= 10;
      }
    });
    
    // Verificar ordem hierárquica (Y deve crescer conforme ordem)
    const sortedByOrder = nodes
      .filter(n => n.metadata?.order)
      .sort((a, b) => a.metadata.order - b.metadata.order);
    
    for (let i = 1; i < sortedByOrder.length; i++) {
      const prevNode = sortedByOrder[i - 1];
      const currentNode = sortedByOrder[i];
      
      if (currentNode.position?.y <= prevNode.position?.y) {
        issues.push(`Ordem hierárquica incorreta: nó ${currentNode.id} deveria estar abaixo de ${prevNode.id}`);
        score -= 15;
      }
    }
    
    return {
      isValid: issues.length === 0 && score >= 80,
      issues,
      score: Math.max(0, score)
    };
  }
  
  /**
   * Testa conectividade com a API
   */
  static async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const testPrompt = this.buildOptimizedPrompt('teste de conexão simples', {
        includeDecisions: false,
        detectLoops: false,
        useThematicColors: false,
        addIcons: false,
        complexity: 'simple',
        style: 'minimal'
      });

      const response = await this.callDeepSeekAPI(testPrompt);
      this.validateAIResponse(response);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }
  
  /**
   * Gera fluxograma via API com retry automático e validação de layout
   */
  static async generateWithRetry(
    prompt: string, 
    options: GenerationOptions,
    maxRetries: number = 3
  ): Promise<AIFlowchartResponse> {
    let lastError: Error | null = null;
    let bestResult: AIFlowchartResponse | null = null;
    let bestScore = 0;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🤖 Tentativa ${attempt}/${maxRetries} - Gerando com layout otimizado...`);
        
        const optimizedPrompt = this.buildOptimizedPrompt(prompt, options);
        const response = await this.callDeepSeekAPI(optimizedPrompt);
        const validatedData = this.validateAIResponse(response);
        
        // Validar qualidade do layout
        const layoutValidation = this.validateLayoutPositions(validatedData.nodes);
        console.log(`📊 Qualidade do layout: ${layoutValidation.score}/100`);
        
        // Se o layout está muito bom, usar imediatamente
        if (layoutValidation.score >= 90) {
          console.log(`✅ Layout excelente na tentativa ${attempt} (${layoutValidation.score}/100)`);
          return validatedData;
        }
        
        // Guardar o melhor resultado até agora
        if (layoutValidation.score > bestScore) {
          bestResult = validatedData;
          bestScore = layoutValidation.score;
        }
        
        console.log(`⚠️ Layout da tentativa ${attempt} pode ser melhorado (${layoutValidation.score}/100)`);
        
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Erro desconhecido');
        console.warn(`⚠️ Tentativa ${attempt} falhou:`, lastError.message);
        
        if (attempt < maxRetries) {
          // Aguardar antes de tentar novamente (backoff exponencial)
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          console.log(`⏳ Aguardando ${delay}ms antes da próxima tentativa...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // Se temos um resultado válido, mesmo que não perfeito, usar ele
    if (bestResult) {
      console.log(`🎯 Usando melhor resultado obtido (${bestScore}/100 pontos)`);
      return bestResult;
    }
    
    throw new Error(`Falha após ${maxRetries} tentativas. Último erro: ${lastError?.message}`);
  }
  
  /**
   * Gera resposta mock para testes (método que estava faltando)
   */
  static generateMockResponse(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    console.log('🎭 Gerando resposta mock para testes...');
    
    // Analisar prompt para gerar conteúdo contextual
    const promptLower = prompt.toLowerCase();
    
    let title = 'Processo Mock';
    let processLabel = 'Processar';
    let processIcon = '⚙️';
    
    // Gerar conteúdo baseado no prompt
    if (promptLower.includes('login') || promptLower.includes('autenticação')) {
      title = 'Sistema de Login Mock';
      processLabel = 'Validar Credenciais';
      processIcon = '🔐';
    } else if (promptLower.includes('pagamento') || promptLower.includes('compra')) {
      title = 'Processo de Pagamento Mock';
      processLabel = 'Processar Pagamento';
      processIcon = '💳';
    } else if (promptLower.includes('cadastro') || promptLower.includes('registro')) {
      title = 'Sistema de Cadastro Mock';
      processLabel = 'Validar Dados';
      processIcon = '📝';
    }
    
    // Usar coordenadas otimizadas do documento
    const mockResponse: AIFlowchartResponse = {
      title,
      description: `Mock response para: ${prompt.slice(0, 50)}...`,
      nodes: [
        {
          id: 'start-mock',
          type: 'ellipse',
          label: 'Início',
          position: { x: 400, y: 100 }, // Coordenada otimizada Y=100
          style: {
            backgroundColor: '#10b981',
            textColor: '#ffffff',
            icon: options.addIcons ? '🚀' : '',
            fontSize: 14
          },
          metadata: {
            category: 'start',
            isInteractive: false,
            order: 1
          }
        },
        {
          id: 'process-mock',
          type: 'square',
          label: processLabel,
          position: { x: 400, y: 350 }, // Coordenada otimizada Y=350
          style: {
            backgroundColor: '#3b82f6',
            textColor: '#ffffff',
            icon: options.addIcons ? processIcon : '',
            fontSize: 14
          },
          metadata: {
            category: 'process',
            isInteractive: false,
            order: 2
          }
        }
      ],
      edges: [
        {
          from: 'start-mock',
          to: 'process-mock',
          label: '',
          style: { animated: true, color: '#374151' }
        }
      ]
    };
    
    // Adicionar nó de decisão se solicitado
    if (options.includeDecisions) {
      mockResponse.nodes.push({
        id: 'decision-mock',
        type: 'triangle',
        label: 'Continuar?',
        position: { x: 400, y: 600 }, // Coordenada otimizada Y=600
        style: {
          backgroundColor: '#f59e0b',
          textColor: '#ffffff',
          icon: options.addIcons ? '❓' : '',
          fontSize: 14
        },
        metadata: {
          category: 'decision',
          isInteractive: false,
          order: 3
        }
      });
      
      mockResponse.edges.push({
        from: 'process-mock',
        to: 'decision-mock',
        label: '',
        style: { animated: true, color: '#374151' }
      });
    }
    
    // Adicionar nó final
    const finalNodeId = 'end-mock';
    const finalOrder = options.includeDecisions ? 4 : 3;
    const finalY = options.includeDecisions ? 850 : 600; // Coordenadas otimizadas
    
    mockResponse.nodes.push({
      id: finalNodeId,
      type: 'ellipse',
      label: 'Concluído',
      position: { x: 400, y: finalY },
      style: {
        backgroundColor: '#10b981',
        textColor: '#ffffff',
        icon: options.addIcons ? '✅' : '',
        fontSize: 14
      },
      metadata: {
        category: 'end',
        isInteractive: false,
        order: finalOrder
      }
    });
    
    // Conectar ao nó final
    const lastNodeId = options.includeDecisions ? 'decision-mock' : 'process-mock';
    mockResponse.edges.push({
      from: lastNodeId,
      to: finalNodeId,
      label: options.includeDecisions ? 'Sim' : '',
      style: { animated: true, color: '#374151' }
    });
    
    console.log('✅ Resposta mock gerada com coordenadas otimizadas');
    return mockResponse;
  }

  /**
   * Analisa um prompt e sugere melhorias para layout otimizado
   */
  static analyzePromptForOptimizedLayout(prompt: string): {
    score: number;
    suggestions: string[];
    estimatedComplexity: 'simple' | 'medium' | 'complex';
    layoutRecommendations: string[];
  } {
    const suggestions: string[] = [];
    const layoutRecommendations: string[] = [];
    let score = 50;
    
    // Analisar tamanho e clareza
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
    const processKeywords = ['processo', 'fluxo', 'etapa', 'passo', 'fase', 'procedimento'];
    const hasProcessWords = processKeywords.some(keyword => 
      prompt.toLowerCase().includes(keyword)
    );
    
    if (hasProcessWords) {
      score += 15;
      layoutRecommendations.push('✅ Palavras de processo detectadas - usar layout linear');
    } else {
      suggestions.push('Adicione palavras que indiquem processo (etapas, passos, fases)');
      score -= 10;
    }
    
    // Detectar complexidade para recomendações de layout
    const decisionKeywords = ['se', 'caso', 'decisão', 'escolha', 'opção', 'alternativa'];
    const hasDecisions = decisionKeywords.some(keyword => 
      prompt.toLowerCase().includes(keyword)
    );
    
    let estimatedComplexity: 'simple' | 'medium' | 'complex' = 'simple';
    
    if (hasDecisions) {
      estimatedComplexity = 'medium';
      layoutRecommendations.push('🌳 Decisões detectadas - usar layout ramificado com 300px para decisões');
      layoutRecommendations.push('📍 Posicionar decisões em Y=600 para melhor ramificação');
      score += 10;
    }
    
    // Detectar múltiplos processos
    const processCount = (prompt.match(/\b(fazer|criar|validar|processar|enviar|receber|analisar|verificar)\b/gi) || []).length;
    
    if (processCount > 5) {
      estimatedComplexity = 'complex';
      layoutRecommendations.push('🧩 Processo complexo - usar matriz hierárquica');
      layoutRecommendations.push('📏 Aplicar espaçamento de 250-300px entre níveis');
    } else if (processCount > 2) {
      if (estimatedComplexity === 'simple') estimatedComplexity = 'medium';
      layoutRecommendations.push('📊 Processo médio - usar layout linear com espaçamento de 250px');
    }
    
    // Recomendações específicas de layout
    layoutRecommendations.push('🎯 Centralizar fluxo em X=400 para melhor simetria');
    layoutRecommendations.push('📐 Manter espaçamento mínimo de 200px entre nós');
    layoutRecommendations.push('🔗 Preferir conexões retas ou em L com uma curva apenas');
    
    // Verificar verbos de ação
    const actionVerbs = prompt.match(/\b(validar|processar|enviar|criar|analisar|verificar|confirmar)\b/gi);
    if (actionVerbs && actionVerbs.length > 0) {
      score += 15;
      layoutRecommendations.push(`✅ ${actionVerbs.length} verbo(s) de ação detectado(s) - bom para sequência lógica`);
    } else {
      suggestions.push('Use verbos de ação claros (validar, processar, enviar, etc.)');
      score -= 15;
    }
    
    return {
      score: Math.max(0, Math.min(100, score)),
      suggestions,
      estimatedComplexity,
      layoutRecommendations
    };
  }
}