// services/ai/apiClient.ts - Cliente para API DeepSeek com Layout Final Otimizado

import type { GenerationOptions, AIFlowchartResponse } from './types';
import { AI_CONFIG } from './types';

/**
 * Cliente para comunicação com a API DeepSeek
 * Agora solicita à IA que retorne layout final otimizado - SEM pós-processamento
 */
export class APIClient {
  
  /**
   * Constrói prompt otimizado com diretrizes para LAYOUT FINAL - sem pós-processamento
   */
  static buildOptimizedPrompt(prompt: string, options: GenerationOptions): string {
    const systemPrompt = `Você é um especialista em criar fluxogramas profissionais com LAYOUT FINAL OTIMIZADO.

🚨 CRÍTICO: RETORNE O LAYOUT FINAL OTIMIZADO - NÃO PRECISARÁ DE PÓS-PROCESSAMENTO!
- Posições exatas com espaçamento de 250-300px já aplicado
- Coordenadas finais já otimizadas e testadas
- Sem sobreposições ou conflitos de posicionamento
- Layout pronto para uso direto no sistema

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

🎯 DIRETRIZES CRÍTICAS - LAYOUT FINAL OTIMIZADO (ZERO PÓS-PROCESSAMENTO):

1. 🚨 ESPAÇAMENTO FINAL OBRIGATÓRIO - APLICAR AGORA:
   - DISTÂNCIA MÍNIMA ABSOLUTA: 250px entre nós adjacentes (já calculada e aplicada)
   - DISTÂNCIA ÓTIMA: 300px para máxima clareza visual (usar preferencialmente)
   - ZERO sobreposições - verificar cada posição antes de retornar
   - ZERO conflitos - garantir espaço suficiente para todas as conexões

2. 🎛️ COORDENADAS FINAIS EXATAS - NÃO APROXIMADAS:
   - Centro de referência FIXO: X = 400 (centralização perfeita)
   - Coordenadas PRECISAS por nível (usar exatamente estas):
     • Nível 1 (início): Y = 100
     • Nível 2 (primeiro processo): Y = 400  
     • Nível 3 (decisões/processos): Y = 700
     • Nível 4 (processos finais): Y = 1000
     • Nível 5 (fim): Y = 1300

3. 📐 DISTRIBUIÇÃO HORIZONTAL FINAL EQUILIBRADA:
   - 1 nó: X = 400 (perfeita centralização)
   - 2 nós: X = 200, 600 (simetria total)
   - 3 nós: X = 150, 400, 650 (distribuição ótima)
   - 4+ nós: distribuir uniformemente mantendo 250px+ entre cada

4. 🔺 TRATAMENTO ESPECIAL PARA DECISÕES (TRIÂNGULOS):
   - Espaçamento EXTRA de 350px para ramificações
   - Posição Y dedicada: Y = 700 para permitir divisão do fluxo
   - Nós filhos das decisões: Y = 1050 (350px abaixo da decisão)
   - Distribuição horizontal das ramificações: X = centro ± 300px

5. 🎨 POSICIONAMENTO INTELIGENTE POR TIPO:
   - start (ellipse): X=400, Y=100 (topo centralizado FIXO)
   - process (square): aplicar coordenadas de nível com espaçamento ótimo
   - decision (triangle): Y=700 + espaçamento extra para filhos
   - end (ellipse): Y=final + 300px (garantir espaço suficiente)

6. ✅ VALIDAÇÃO AUTOMÁTICA ANTES DE RETORNAR:
   - Verificar: distância mínima 250px entre TODOS os nós
   - Verificar: centralização perfeita (média X ≈ 400)
   - Verificar: progressão Y crescente e consistente
   - Verificar: zero sobreposições ou conflitos

7. 🔗 CONEXÕES OTIMIZADAS:
   - Preferir conexões verticais diretas quando possível
   - Para ramificações: usar curvas suaves com raio adequado
   - Evitar cruzamentos de linhas ajustando posições se necessário

8. 📏 CÁLCULOS DE ESPAÇAMENTO AUTOMÁTICO:
   - Para N nós no mesmo nível: espaçamento = max(250px, (800px / N))
   - Sempre centralizar o conjunto em X=400
   - Manter proporção áurea quando possível (1.618:1)

🎯 CONFIGURAÇÕES ESPECÍFICAS DESTA GERAÇÃO:
- ${options.addIcons ? 'Incluir ícones apropriados em cada nó' : 'Sem ícones nos nós'}
- ${options.includeDecisions ? 'Incluir decisões com espaçamento extra de 350px para ramificações' : 'Minimizar decisões, usar layout linear'}
- Complexidade: ${options.complexity === 'simple' ? 'máximo 5 nós com espaçamento ótimo de 300px' : options.complexity === 'medium' ? '5-15 nós com distribuição equilibrada' : '15+ nós com hierarquia clara e espaçamento consistente'}
- Estilo: ${options.style} (aplicar cores apropriadas mantendo contraste)

🚨 INSTRUÇÕES FINAIS CRÍTICAS:
1. CALCULE todas as posições com precisão matemática
2. APLIQUE o espaçamento ótimo de 250-300px AGORA
3. TESTE mentalmente se há sobreposições antes de retornar
4. GARANTA que o layout está pronto para uso direto
5. NÃO deixe posicionamento "aproximado" - seja EXATO

RESULTADO ESPERADO: Layout perfeito e otimizado que não precise de ajustes posteriores!`;

    const userPrompt = `Crie um fluxograma com LAYOUT FINAL OTIMIZADO para: ${prompt}

🎯 APLICAR IMEDIATAMENTE:
- Espaçamento mínimo de 250px entre todos os nós (verificado)
- Coordenadas finais exatas usando os valores sugeridos acima
- Centralização perfeita em X=400
- Hierarquia clara com espaçamento vertical consistente de 300px
- Zero sobreposições garantidas
- Layout pronto para uso direto - SEM necessidade de pós-processamento

Retorne APENAS o JSON com layout final completamente otimizado.`;

    return `${systemPrompt}\n\nUsuário: ${userPrompt}`;
  }
  
  /**
   * Chama a API DeepSeek com timeout otimizado
   */
  static async callDeepSeekAPI(prompt: string): Promise<string> {
    const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

    if (!API_KEY) {
      throw new Error('VITE_DEEPSEEK_API_KEY não configurada');
    }

    try {
      console.log('🤖 Solicitando layout final otimizado da IA...');
      
      const response = await fetch(AI_CONFIG.API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: AI_CONFIG.MODEL,
          temperature: 0.3, // Reduzido para maior consistência no layout
          max_tokens: AI_CONFIG.DEFAULT_MAX_TOKENS,
          messages: [
            { 
              role: "system", 
              content: "Você é um especialista em criar fluxogramas com layout final otimizado. Retorne APENAS JSON válido com posições exatas e espaçamento de 250-300px já aplicado. NÃO será feito pós-processamento."
            },
            { role: "user", content: prompt }
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro da API: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('Resposta da API em formato inesperado');
      }

      const content = data.choices[0].message.content;
      console.log('✅ Layout final otimizado recebido da IA');
      
      return content;

    } catch (error) {
      console.log(`❌ Erro na comunicação com API: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      throw new Error(`Falha na comunicação com IA: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }
  
  /**
   * Valida resposta da IA verificando se o layout está otimizado
   */
  static validateAIResponse(response: string): AIFlowchartResponse {
    try {
      // Limpar resposta se necessário
      const cleanedResponse = response.replace(/```json\s*|\s*```/g, '').trim();
      const data = JSON.parse(cleanedResponse);
      
      // Validação básica de estrutura
      if (!data.title || !data.nodes || !Array.isArray(data.nodes) || !data.edges || !Array.isArray(data.edges)) {
        throw new Error('Estrutura JSON inválida');
      }
      
      // Validação crítica de layout otimizado
      const layoutValidation = this.validateOptimizedLayout(data.nodes);
      
      if (layoutValidation.score < 80) {
        console.warn('⚠️ Layout da IA não está otimizado:', layoutValidation.issues);
        console.log('📊 Pontuação do layout:', layoutValidation.score + '/100');
        
        // Ainda retornar, mas com aviso
        console.log('🔄 Layout será usado mesmo assim - pode precisar de ajuste manual');
      } else {
        console.log('✅ Layout da IA está bem otimizado!', layoutValidation.score + '/100');
      }
      
      return data;
      
    } catch (error) {
      throw new Error(`Erro ao processar resposta da IA: ${error instanceof Error ? error.message : 'JSON inválido'}`);
    }
  }
  
  /**
   * Valida layout otimizado com logs detalhados
   */
  private static validateOptimizedLayout(nodes: any[]): { score: number; issues: string[] } {
    const issues: string[] = [];
    let score = 100;

    // Verificar sobreposições
    const overlaps = this.detectOverlaps(nodes);
    if (overlaps > 0) {
      score -= overlaps * 10;
      issues.push(`${overlaps} sobreposições detectadas`);
      console.log(`⚠️ ${overlaps} sobreposições de nós detectadas`);
    }

    // Verificar espaçamento
    const badSpacing = this.checkSpacing(nodes);
    if (badSpacing > 0) {
      score -= badSpacing * 5;
      issues.push(`${badSpacing} problemas de espaçamento`);
      console.log(`⚠️ ${badSpacing} problemas de espaçamento detectados`);
    }

    // Verificar alinhamento
    const misalignments = this.checkAlignment(nodes);
    if (misalignments > 0) {
      score -= misalignments * 3;
      issues.push(`${misalignments} problemas de alinhamento`);
      console.log(`⚠️ ${misalignments} problemas de alinhamento detectados`);
    }

    // Log do resultado da validação
    if (score >= 85) {
      console.log(`✅ Layout da IA está bem otimizado! ${score}/100`);
    } else if (score >= 70) {
      console.log(`⚠️ Layout da IA precisa de ajustes: ${score}/100`);
    } else {
      console.log(`❌ Layout da IA tem problemas significativos: ${score}/100`);
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Detecta sobreposições entre nós
   */
  private static detectOverlaps(nodes: any[]): number {
    let overlaps = 0;
    const MINIMUM_DISTANCE = 200;

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        if (nodeA.position && nodeB.position) {
          const dx = nodeA.position.x - nodeB.position.x;
          const dy = nodeA.position.y - nodeB.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < MINIMUM_DISTANCE) {
            overlaps++;
          }
        }
      }
    }

    return overlaps;
  }

  /**
   * Verifica problemas de espaçamento
   */
  private static checkSpacing(nodes: any[]): number {
    let spacingIssues = 0;
    const OPTIMAL_SPACING = 250;
    const MIN_SPACING = 200;
    const MAX_SPACING = OPTIMAL_SPACING * 1.6; // 400px

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        if (nodeA.position && nodeB.position) {
          const distance = Math.sqrt(
            Math.pow(nodeA.position.x - nodeB.position.x, 2) + 
            Math.pow(nodeA.position.y - nodeB.position.y, 2)
          );
          
          // Verificar se está dentro do range ótimo baseado em OPTIMAL_SPACING
          if (distance >= MIN_SPACING && distance < (MIN_SPACING + 20)) {
            spacingIssues++; // Muito próximo do mínimo
          } else if (distance > MAX_SPACING) {
            spacingIssues++; // Muito distante do ótimo
          }
        }
      }
    }

    return spacingIssues;
  }

  /**
   * Verifica problemas de alinhamento
   */
  private static checkAlignment(nodes: any[]): number {
    let alignmentIssues = 0;
    const ALIGNMENT_TOLERANCE = 20;

    // Agrupar nós por níveis aproximados (Y similar)
    const levels: any[][] = [];
    
    nodes.forEach(node => {
      if (!node.position) return;
      
      let addedToLevel = false;
      for (const level of levels) {
        if (level.length > 0) {
          const avgY = level.reduce((sum, n) => sum + n.position.y, 0) / level.length;
          if (Math.abs(node.position.y - avgY) <= ALIGNMENT_TOLERANCE * 3) {
            level.push(node);
            addedToLevel = true;
            break;
          }
        }
      }
      
      if (!addedToLevel) {
        levels.push([node]);
      }
    });

    // Verificar alinhamento horizontal dentro de cada nível
    levels.forEach(level => {
      if (level.length > 1) {
        // Verificar se estão bem distribuídos horizontalmente
        level.sort((a, b) => a.position.x - b.position.x);
        
        for (let i = 1; i < level.length; i++) {
          const spacing = level[i].position.x - level[i-1].position.x;
          if (spacing < 150) { // Muito próximos horizontalmente
            alignmentIssues++;
          }
        }
        
        // Verificar alinhamento Y dentro do nível
        const avgY = level.reduce((sum, n) => sum + n.position.y, 0) / level.length;
        level.forEach(node => {
          if (Math.abs(node.position.y - avgY) > ALIGNMENT_TOLERANCE) {
            alignmentIssues++;
          }
        });
      }
    });

    return alignmentIssues;
  }
  
  /**
   * Gera resposta mock com layout otimizado para fallback
   */
  static generateMockResponse(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    console.log('🔄 Gerando mock com layout final otimizado...');
    
    const title = this.generateTitleFromPrompt(prompt);
    const nodeCount = options.complexity === 'simple' ? 4 : options.complexity === 'medium' ? 6 : 8;
    
    const mockResponse: AIFlowchartResponse = {
      title,
      description: `Fluxograma gerado para: ${prompt.slice(0, 50)}...`,
      nodes: [],
      edges: []
    };
    
    // Aplicar coordenadas finais otimizadas
    const levels = [100, 400, 700, 1000, 1300, 1600, 1900, 2200];
    
    // Nó inicial
    mockResponse.nodes.push({
      id: 'start',
      type: 'ellipse',
      label: 'Início',
      position: { x: 400, y: 100 }, // Coordenada final otimizada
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
    });
    
    // Nós intermediários com espaçamento ótimo
    for (let i = 1; i < nodeCount - 1; i++) {
      const nodeId = `step_${i}`;
      const isDecision = options.includeDecisions && i === Math.floor(nodeCount / 2);
      
      mockResponse.nodes.push({
        id: nodeId,
        type: isDecision ? 'triangle' : 'square',
        label: isDecision ? 'Validar dados?' : `Processo ${i}`,
        position: { 
          x: 400, // Centralizado
          y: levels[i] // Espaçamento final otimizado
        },
        style: {
          backgroundColor: isDecision ? '#f59e0b' : '#3b82f6',
          textColor: '#ffffff',
          icon: options.addIcons ? (isDecision ? '❓' : '⚙️') : '',
          fontSize: 14
        },
        metadata: {
          category: isDecision ? 'decision' : 'process',
          isInteractive: false,
          order: i + 1
        }
      });
      
      // Conectar ao nó anterior
      const prevNodeId = i === 1 ? 'start' : `step_${i-1}`;
      mockResponse.edges.push({
        from: prevNodeId,
        to: nodeId,
        label: '',
        style: { animated: true, color: '#374151' }
      });
    }
    
    // Nó final
    const finalNodeId = 'end';
    mockResponse.nodes.push({
      id: finalNodeId,
      type: 'ellipse',
      label: 'Fim',
      position: { 
        x: 400, // Centralizado
        y: levels[nodeCount - 1] // Posição final otimizada
      },
      style: {
        backgroundColor: '#ef4444',
        textColor: '#ffffff',
        icon: options.addIcons ? '✅' : '',
        fontSize: 14
      },
      metadata: {
        category: 'end',
        isInteractive: false,
        order: nodeCount
      }
    });
    
    // Conectar último nó ao final
    const lastNodeId = nodeCount > 2 ? `step_${nodeCount - 2}` : 'start';
    mockResponse.edges.push({
      from: lastNodeId,
      to: finalNodeId,
      label: '',
      style: { animated: true, color: '#374151' }
    });
    
    console.log('✅ Mock gerado com coordenadas finais otimizadas');
    return mockResponse;
  }
  
  /**
   * Gera título baseado no prompt
   */
  static generateTitleFromPrompt(prompt: string): string {
    const keywords = prompt.toLowerCase().match(/\b(processo|sistema|fluxo|validação|análise|aprovação)\b/g);
    const baseTitle = keywords ? keywords[0] : 'processo';
    
    return `${baseTitle.charAt(0).toUpperCase() + baseTitle.slice(1)} Otimizado`;
  }
  
  /**
   * Testa conexão com a API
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
   * Gera fluxograma via API com retry otimizado
   */
  static async generateWithRetry(
    prompt: string, 
    options: GenerationOptions,
    maxRetries: number = 2 // Reduzido de 3 para 2 - esperamos layout melhor da IA
  ): Promise<AIFlowchartResponse> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🤖 Tentativa ${attempt}/${maxRetries} - Solicitando layout final otimizado...`);
        
        const optimizedPrompt = this.buildOptimizedPrompt(prompt, options);
        const response = await this.callDeepSeekAPI(optimizedPrompt);
        const validatedData = this.validateAIResponse(response);
        
        // Verificar qualidade do layout
        const layoutValidation = this.validateOptimizedLayout(validatedData.nodes);
        console.log(`📊 Qualidade do layout: ${layoutValidation.score}/100`);
        
        // Se o layout está bom, usar imediatamente
        if (layoutValidation.score >= 85) {
          console.log(`✅ Layout excelente na tentativa ${attempt} (${layoutValidation.score}/100)`);
          console.log('🚀 Layout pronto - SEM pós-processamento necessário!');
          return validatedData;
        }
        
        // Se não estiver bom e ainda há tentativas, tentar novamente
        if (attempt < maxRetries) {
          console.log(`⚠️ Layout da tentativa ${attempt} abaixo do esperado (${layoutValidation.score}/100) - tentando novamente...`);
          continue;
        } else {
          // Última tentativa - aceitar mesmo se não estiver perfeito
          console.log(`⚠️ Usando resultado da última tentativa (${layoutValidation.score}/100)`);
          return validatedData;
        }
        
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Erro desconhecido');
        console.log(`❌ Tentativa ${attempt} falhou: ${lastError.message} - tentando novamente...`);
        
        if (attempt === maxRetries) {
          console.log(`❌ Todas as ${maxRetries} tentativas falharam`);
          throw lastError;
        }
        
        // Aguardar antes da próxima tentativa
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
    
    throw lastError || new Error('Todas as tentativas falharam');
  }
}