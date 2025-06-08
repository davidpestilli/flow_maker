// services/ai/apiClient.ts - Versão otimizada para prevenir sobreposições

import type { GenerationOptions, AIFlowchartResponse } from './types';
import { AI_CONFIG } from './types';

/**
 * Cliente otimizado para comunicação com a API DeepSeek
 * Foco na prevenção de sobreposições de triângulos
 */
export class APIClient {
  
  /**
   * Constrói prompt super otimizado para evitar sobreposições
   */
  static buildOptimizedPrompt(prompt: string, options: GenerationOptions): string {
    const systemPrompt = `Você é um especialista em criar fluxogramas profissionais com LAYOUT PERFEITO e ZERO SOBREPOSIÇÕES.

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

🚨 REGRAS CRÍTICAS ANTI-SOBREPOSIÇÃO:

1. ESPAÇAMENTO OBRIGATÓRIO:
   - TRIÂNGULOS (decisão): mínimo 200px de distância de qualquer outro nó
   - QUADRADOS (processo): mínimo 150px entre si
   - CÍRCULOS/ELIPSES: mínimo 120px entre si
   - NUNCA coloque nós na mesma coordenada Y se estiverem próximos em X

2. POSICIONAMENTO INTELIGENTE:
   - Distribua nós em NÍVEIS HIERÁRQUICOS claros (Y diferente para cada nível)
   - Use múltiplos de 150 para coordenadas Y: 100, 250, 400, 550, etc.
   - Use múltiplos de 200 para coordenadas X: 200, 400, 600, 800, etc.
   - TRIÂNGULOS sempre em posições "isoladas" com espaço ao redor

3. ESTRUTURA VISUAL PERFEITA:
   - Nível 1 (Y=100): Nó de início (ellipse verde)
   - Nível 2 (Y=250): Primeiros processos (squares azuis)
   - Nível 3 (Y=400): Decisões (triangles amarelos) - COM ESPAÇO EXTRA
   - Nível 4 (Y=550): Processos finais
   - Nível 5 (Y=700): Nó de fim (ellipse verde)

4. LAYOUTS SEGUROS POR COMPLEXIDADE:

SIMPLES (até 5 nós):
- Distribuição vertical: X=400 (centro), Y variando de 100 a 500
- Espaçamento: 100px entre níveis

MÉDIO (6-15 nós):
- 2-3 colunas: X=300, X=500, X=700
- Espaçamento: 150px entre níveis, 200px entre colunas
- Triângulos sempre isolados

COMPLEXO (15+ nós):
- Grid organizado: 3-4 colunas
- Espaçamento generoso: 200px entre tudo
- Triângulos em posições estratégicas

5. VALIDAÇÃO MATEMÁTICA:
   - Antes de definir uma posição, verifique se há pelo menos 150px de qualquer nó existente
   - Para triângulos, verifique 200px mínimo
   - Use coordenadas "redondas" (múltiplos de 50)

6. CORES E ESTILOS OTIMIZADOS:
   - start/end: ellipse, #10b981 (verde)
   - process: square, #3b82f6 (azul)
   - decision: triangle, #f59e0b (amarelo) - SEMPRE COM ESPAÇO EXTRA
   - data: circle, #8b5cf6 (roxo)

EXEMPLO DE POSICIONAMENTO PERFEITO:
{
  "nodes": [
    {"id": "start", "type": "ellipse", "position": {"x": 400, "y": 100}},
    {"id": "proc1", "type": "square", "position": {"x": 400, "y": 250}},
    {"id": "decision", "type": "triangle", "position": {"x": 400, "y": 450}}, // ESPAÇO EXTRA
    {"id": "proc2", "type": "square", "position": {"x": 200, "y": 600}},
    {"id": "proc3", "type": "square", "position": {"x": 600, "y": 600}},
    {"id": "end", "type": "ellipse", "position": {"x": 400, "y": 750}}
  ]
}

${options.addIcons ? '7. ÍCONES: Inclua ícones apropriados para cada tipo de nó' : '7. ÍCONES: Não use ícones'}
${options.includeDecisions ? '8. DECISÕES: Inclua nós de decisão com fluxos Sim/Não claros e POSICIONAMENTO ISOLADO' : '8. DECISÕES: Minimize nós de decisão'}

COMPLEXIDADE SOLICITADA: ${this.getComplexityInstructions(options.complexity)}

LEMBRE-SE: O layout será reprocessado automaticamente, mas sua estrutura inicial deve estar PERFEITA para evitar correções desnecessárias.`;

    const userPrompt = `Crie um fluxograma com ZERO SOBREPOSIÇÕES para: ${prompt}
    
FOQUE em posicionamento inteligente e espaçamento generoso entre nós, especialmente triângulos.`;

    return `${systemPrompt}\n\nUsuário: ${userPrompt}`;
  }

  /**
   * Instruções específicas por complexidade
   */
  private static getComplexityInstructions(complexity: string): string {
    switch (complexity) {
      case 'simple':
        return `SIMPLES (máximo 5 nós):
- Layout linear vertical com X=400
- Y: 100, 250, 400, 550, 700
- Um triângulo máximo na posição Y=400`;
      
      case 'medium':
        return `MÉDIO (5-15 nós):
- 2-3 colunas: X=250, X=400, X=550
- 3-5 níveis: Y=100, 250, 400, 550, 700
- Triângulos sempre isolados nas bordas ou centro
- Máximo 2-3 triângulos bem espaçados`;
      
      case 'complex':
        return `COMPLEXO (15+ nós):
- Grid 3x5 ou 4x4: colunas X=200, 400, 600, 800
- Níveis Y=100, 250, 400, 550, 700, 850
- Triângulos estrategicamente posicionados
- Ramificações claras com espaço generoso`;
      
      default:
        return 'Complexidade média com layout balanceado';
    }
  }
  
  /**
   * Chama a API DeepSeek com configurações otimizadas
   */
  static async callDeepSeekAPI(prompt: string): Promise<string> {
    const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

    if (!API_KEY) {
      throw new Error('VITE_DEEPSEEK_API_KEY não configurada');
    }

    try {
      console.log('🤖 Enviando prompt otimizado para API...');
      
      const response = await fetch(AI_CONFIG.API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: AI_CONFIG.MODEL,
          temperature: 0.3, // Reduzido para maior consistência
          max_tokens: AI_CONFIG.DEFAULT_MAX_TOKENS,
          messages: [
            { 
              role: "system", 
              content: "Você é um especialista em criar fluxogramas profissionais com layout perfeito. Retorne APENAS JSON válido com posicionamento inteligente que evite sobreposições."
            },
            { 
              role: "user", 
              content: prompt 
            }
          ]
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erro na API:', response.status, errorText);
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Resposta da API recebida');
      
      return data.choices[0]?.message?.content || '';
      
    } catch (error) {
      console.error('❌ Erro ao chamar API DeepSeek:', error);
      throw error;
    }
  }

  /**
   * Pós-processamento para garantir layout perfeito
   */
  static postProcessAIResponse(aiData: AIFlowchartResponse): AIFlowchartResponse {
    console.log('🔧 Pós-processando resposta da IA...');
    
    // 1. Validar e corrigir posições
    const correctedNodes = this.validateAndCorrectPositions(aiData.nodes);
    
    // 2. Aplicar espaçamento inteligente
    const spacedNodes = this.applyIntelligentSpacing(correctedNodes);
    
    // 3. Corrigir triângulos especificamente
    const triangleOptimized = this.optimizeTriangleLayout(spacedNodes);
    
    return {
      ...aiData,
      nodes: triangleOptimized
    };
  }

  /**
   * Valida e corrige posições básicas
   */
  private static validateAndCorrectPositions(nodes: any[]): any[] {
    return nodes.map(node => ({
      ...node,
      position: {
        x: Math.max(100, Math.round(node.position.x / 50) * 50), // Arredondar para múltiplos de 50
        y: Math.max(100, Math.round(node.position.y / 50) * 50)
      }
    }));
  }

  /**
   * Aplica espaçamento inteligente
   */
  private static applyIntelligentSpacing(nodes: any[]): any[] {
    const spacedNodes = [...nodes];
    const MIN_DISTANCE = 150;
    const TRIANGLE_DISTANCE = 200;
    
    for (let i = 0; i < spacedNodes.length; i++) {
      for (let j = i + 1; j < spacedNodes.length; j++) {
        const nodeA = spacedNodes[i];
        const nodeB = spacedNodes[j];
        
        const distance = Math.sqrt(
          Math.pow(nodeA.position.x - nodeB.position.x, 2) + 
          Math.pow(nodeA.position.y - nodeB.position.y, 2)
        );
        
        const requiredDistance = (nodeA.type === 'triangle' || nodeB.type === 'triangle') ? 
          TRIANGLE_DISTANCE : MIN_DISTANCE;
        
        if (distance < requiredDistance) {
          // Mover nodeB para longe de nodeA
          const angle = Math.atan2(
            nodeB.position.y - nodeA.position.y,
            nodeB.position.x - nodeA.position.x
          );
          
          spacedNodes[j] = {
            ...nodeB,
            position: {
              x: Math.round(nodeA.position.x + Math.cos(angle) * requiredDistance),
              y: Math.round(nodeA.position.y + Math.sin(angle) * requiredDistance)
            }
          };
        }
      }
    }
    
    return spacedNodes;
  }

  /**
   * Otimização específica para layout de triângulos
   */
  private static optimizeTriangleLayout(nodes: any[]): any[] {
    const optimizedNodes = [...nodes];
    const triangles = optimizedNodes.filter(node => node.type === 'triangle');
    
    console.log(`🔺 Otimizando ${triangles.length} triângulos...`);
    
    triangles.forEach(triangle => {
      // Encontrar posição ideal para o triângulo
      const idealPosition = this.findIdealTrianglePosition(triangle, optimizedNodes);
      
      const triangleIndex = optimizedNodes.findIndex(n => n.id === triangle.id);
      if (triangleIndex !== -1) {
        optimizedNodes[triangleIndex] = {
          ...optimizedNodes[triangleIndex],
          position: idealPosition
        };
      }
    });
    
    return optimizedNodes;
  }

  /**
   * Encontra posição ideal para triângulo
   */
  private static findIdealTrianglePosition(triangle: any, allNodes: any[]): { x: number; y: number } {
    const SAFE_DISTANCE = 200;
    const originalPos = triangle.position;
    
    // Posições candidatas em grid
    const candidates = [
      // Posições centrais
      { x: 400, y: 400 },
      { x: 400, y: 550 },
      { x: 400, y: 250 },
      
      // Posições laterais
      { x: 200, y: 400 },
      { x: 600, y: 400 },
      { x: 800, y: 400 },
      
      // Posições extremas
      { x: 200, y: 250 },
      { x: 600, y: 250 },
      { x: 200, y: 550 },
      { x: 600, y: 550 },
      
      // Fallback: posição original ajustada
      { x: originalPos.x, y: originalPos.y }
    ];
    
    // Testar cada candidata
    for (const candidate of candidates) {
      let isSafe = true;
      
      for (const otherNode of allNodes) {
        if (otherNode.id === triangle.id) continue;
        
        const distance = Math.sqrt(
          Math.pow(candidate.x - otherNode.position.x, 2) + 
          Math.pow(candidate.y - otherNode.position.y, 2)
        );
        
        if (distance < SAFE_DISTANCE) {
          isSafe = false;
          break;
        }
      }
      
      if (isSafe) {
        console.log(`✅ Posição segura encontrada para triângulo: (${candidate.x}, ${candidate.y})`);
        return candidate;
      }
    }
    
    // Se não encontrou posição segura, usar a menos conflituosa
    return this.findLeastConflictingTrianglePosition(triangle, allNodes);
  }

  /**
   * Encontra posição com menor conflito para triângulo
   */
  private static findLeastConflictingTrianglePosition(triangle: any, allNodes: any[]): { x: number; y: number } {
    let bestPosition = triangle.position;
    let maxMinDistance = 0;
    
    // Grid de teste
    for (let x = 200; x <= 800; x += 100) {
      for (let y = 250; y <= 700; y += 150) {
        const testPos = { x, y };
        
        // Calcular menor distância para outros nós
        let minDistance = Infinity;
        
        for (const otherNode of allNodes) {
          if (otherNode.id === triangle.id) continue;
          
          const distance = Math.sqrt(
            Math.pow(testPos.x - otherNode.position.x, 2) + 
            Math.pow(testPos.y - otherNode.position.y, 2)
          );
          
          minDistance = Math.min(minDistance, distance);
        }
        
        // Escolher posição com maior distância mínima
        if (minDistance > maxMinDistance) {
          maxMinDistance = minDistance;
          bestPosition = testPos;
        }
      }
    }
    
    console.log(`🔧 Melhor posição para triângulo: (${bestPosition.x}, ${bestPosition.y}) com distância mínima ${Math.round(maxMinDistance)}px`);
    return bestPosition;
  }

  /**
   * Gera resposta simulada para testes (quando API não disponível)
   */
  static generateMockResponse(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    console.log('🧪 Gerando resposta simulada com layout otimizado...');
    
    const isLogin = prompt.toLowerCase().includes('login');
    const isPagamento = prompt.toLowerCase().includes('pagamento');
    const isAprovacao = prompt.toLowerCase().includes('aprovação');
    
    if (isLogin) {
      return this.generateLoginFlowMock(options);
    } else if (isPagamento) {
      return this.generatePaymentFlowMock(options);
    } else if (isAprovacao) {
      return this.generateApprovalFlowMock(options);
    } else {
      return this.generateGenericFlowMock(prompt, options);
    }
  }

  /**
   * Mock otimizado para fluxo de login
   */
  private static generateLoginFlowMock(options: GenerationOptions): AIFlowchartResponse {
    return {
      title: "Sistema de Login Seguro",
      description: "Fluxo completo de autenticação com validações",
      nodes: [
        {
          id: "start",
          type: "ellipse",
          label: "Início",
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: "#10b981",
            textColor: "#ffffff",
            icon: options.addIcons ? "🚀" : "",
            fontSize: 14
          },
          metadata: {
            category: "start",
            isInteractive: false,
            order: 1
          }
        },
        {
          id: "input",
          type: "square",
          label: "Inserir Credenciais",
          position: { x: 400, y: 250 },
          style: {
            backgroundColor: "#3b82f6",
            textColor: "#ffffff",
            icon: options.addIcons ? "👤" : "",
            fontSize: 14
          },
          metadata: {
            category: "process",
            isInteractive: false,
            order: 2
          }
        },
        {
          id: "validate",
          type: "triangle",
          label: "Credenciais Válidas?",
          position: { x: 400, y: 450 }, // Posição isolada
          style: {
            backgroundColor: "#f59e0b",
            textColor: "#ffffff",
            icon: options.addIcons ? "🔍" : "",
            fontSize: 14
          },
          metadata: {
            category: "decision",
            isInteractive: false,
            order: 3
          }
        },
        {
          id: "success",
          type: "square",
          label: "Acesso Liberado",
          position: { x: 200, y: 600 }, // Bem espaçado
          style: {
            backgroundColor: "#10b981",
            textColor: "#ffffff",
            icon: options.addIcons ? "✅" : "",
            fontSize: 14
          },
          metadata: {
            category: "process",
            isInteractive: false,
            order: 4
          }
        },
        {
          id: "error",
          type: "square",
          label: "Mostrar Erro",
          position: { x: 600, y: 600 }, // Bem espaçado
          style: {
            backgroundColor: "#ef4444",
            textColor: "#ffffff",
            icon: options.addIcons ? "❌" : "",
            fontSize: 14
          },
          metadata: {
            category: "process",
            isInteractive: false,
            order: 4
          }
        },
        {
          id: "end",
          type: "ellipse",
          label: "Fim",
          position: { x: 400, y: 750 },
          style: {
            backgroundColor: "#10b981",
            textColor: "#ffffff",
            icon: options.addIcons ? "🏁" : "",
            fontSize: 14
          },
          metadata: {
            category: "end",
            isInteractive: false,
            order: 5
          }
        }
      ],
      edges: [
        {
          from: "start",
          to: "input",
          label: "",
          style: { animated: true, color: "#374151" }
        },
        {
          from: "input",
          to: "validate",
          label: "",
          style: { animated: true, color: "#374151" }
        },
        {
          from: "validate",
          to: "success",
          label: "Sim",
          style: { animated: true, color: "#10b981" }
        },
        {
          from: "validate",
          to: "error",
          label: "Não",
          style: { animated: true, color: "#ef4444" }
        },
        {
          from: "success",
          to: "end",
          label: "",
          style: { animated: true, color: "#374151" }
        },
        {
          from: "error",
          to: "input",
          label: "Tentar Novamente",
          style: { animated: true, color: "#f59e0b" }
        }
      ]
    };
  }

  /**
   * Mock otimizado para fluxo de pagamento
   */
  private static generatePaymentFlowMock(options: GenerationOptions): AIFlowchartResponse {
    return {
      title: "Processo de Pagamento",
      description: "Fluxo completo de pagamento online",
      nodes: [
        {
          id: "start",
          type: "ellipse",
          label: "Iniciar Pagamento",
          position: { x: 400, y: 100 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "💳" : "", fontSize: 14 },
          metadata: { category: "start", isInteractive: false, order: 1 }
        },
        {
          id: "select_method",
          type: "square",
          label: "Selecionar Método",
          position: { x: 400, y: 250 },
          style: { backgroundColor: "#3b82f6", textColor: "#ffffff", icon: options.addIcons ? "💰" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 2 }
        },
        {
          id: "validate_data",
          type: "triangle",
          label: "Dados Válidos?",
          position: { x: 400, y: 450 }, // Isolado
          style: { backgroundColor: "#f59e0b", textColor: "#ffffff", icon: options.addIcons ? "🔍" : "", fontSize: 14 },
          metadata: { category: "decision", isInteractive: false, order: 3 }
        },
        {
          id: "process_payment",
          type: "square",
          label: "Processar Pagamento",
          position: { x: 200, y: 600 },
          style: { backgroundColor: "#8b5cf6", textColor: "#ffffff", icon: options.addIcons ? "⚡" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 4 }
        },
        {
          id: "show_error",
          type: "square",
          label: "Mostrar Erro",
          position: { x: 600, y: 600 },
          style: { backgroundColor: "#ef4444", textColor: "#ffffff", icon: options.addIcons ? "❌" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 4 }
        },
        {
          id: "confirm",
          type: "ellipse",
          label: "Pagamento Confirmado",
          position: { x: 200, y: 750 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "✅" : "", fontSize: 14 },
          metadata: { category: "end", isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: "start", to: "select_method", label: "", style: { animated: true, color: "#374151" } },
        { from: "select_method", to: "validate_data", label: "", style: { animated: true, color: "#374151" } },
        { from: "validate_data", to: "process_payment", label: "Sim", style: { animated: true, color: "#10b981" } },
        { from: "validate_data", to: "show_error", label: "Não", style: { animated: true, color: "#ef4444" } },
        { from: "process_payment", to: "confirm", label: "", style: { animated: true, color: "#374151" } },
        { from: "show_error", to: "select_method", label: "Corrigir", style: { animated: true, color: "#f59e0b" } }
      ]
    };
  }

  /**
   * Mock genérico otimizado
   */
  private static generateGenericFlowMock(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    return {
      title: `Processo: ${prompt.slice(0, 30)}...`,
      description: "Fluxograma gerado automaticamente",
      nodes: [
        {
          id: "start",
          type: "ellipse",
          label: "Início",
          position: { x: 400, y: 100 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "🚀" : "", fontSize: 14 },
          metadata: { category: "start", isInteractive: false, order: 1 }
        },
        {
          id: "process1",
          type: "square",
          label: "Primeira Etapa",
          position: { x: 400, y: 250 },
          style: { backgroundColor: "#3b82f6", textColor: "#ffffff", icon: options.addIcons ? "⚙️" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 2 }
        },
        {
          id: "decision",
          type: "triangle",
          label: "Continuar?",
          position: { x: 400, y: 450 }, // Posição isolada e segura
          style: { backgroundColor: "#f59e0b", textColor: "#ffffff", icon: options.addIcons ? "🔍" : "", fontSize: 14 },
          metadata: { category: "decision", isInteractive: false, order: 3 }
        },
        {
          id: "process2",
          type: "square",
          label: "Finalizar",
          position: { x: 200, y: 600 },
          style: { backgroundColor: "#3b82f6", textColor: "#ffffff", icon: options.addIcons ? "✅" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 4 }
        },
        {
          id: "end",
          type: "ellipse",
          label: "Fim",
          position: { x: 200, y: 750 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "🏁" : "", fontSize: 14 },
          metadata: { category: "end", isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: "start", to: "process1", label: "", style: { animated: true, color: "#374151" } },
        { from: "process1", to: "decision", label: "", style: { animated: true, color: "#374151" } },
        { from: "decision", to: "process2", label: "Sim", style: { animated: true, color: "#10b981" } },
        { from: "process2", to: "end", label: "", style: { animated: true, color: "#374151" } }
      ]
    };
  }

  /**
   * Mock para fluxo de aprovação
   */
  private static generateApprovalFlowMock(options: GenerationOptions): AIFlowchartResponse {
    return {
      title: "Fluxo de Aprovação",
      description: "Processo de aprovação hierárquica",
      nodes: [
        {
          id: "start",
          type: "ellipse",
          label: "Solicitação",
          position: { x: 400, y: 100 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "📝" : "", fontSize: 14 },
          metadata: { category: "start", isInteractive: false, order: 1 }
        },
        {
          id: "review",
          type: "square",
          label: "Revisar Documento",
          position: { x: 400, y: 250 },
          style: { backgroundColor: "#3b82f6", textColor: "#ffffff", icon: options.addIcons ? "👀" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 2 }
        },
        {
          id: "approve",
          type: "triangle",
          label: "Aprovado?",
          position: { x: 400, y: 450 }, // Bem isolado
          style: { backgroundColor: "#f59e0b", textColor: "#ffffff", icon: options.addIcons ? "❓" : "", fontSize: 14 },
          metadata: { category: "decision", isInteractive: false, order: 3 }
        },
        {
          id: "approved",
          type: "square",
          label: "Documento Aprovado",
          position: { x: 150, y: 600 }, // Espaçamento generoso
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "✅" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 4 }
        },
        {
          id: "rejected",
          type: "square",
          label: "Solicitar Correções",
          position: { x: 650, y: 600 }, // Espaçamento generoso
          style: { backgroundColor: "#ef4444", textColor: "#ffffff", icon: options.addIcons ? "❌" : "", fontSize: 14 },
          metadata: { category: "process", isInteractive: false, order: 4 }
        },
        {
          id: "end",
          type: "ellipse",
          label: "Processo Finalizado",
          position: { x: 400, y: 750 },
          style: { backgroundColor: "#10b981", textColor: "#ffffff", icon: options.addIcons ? "🏁" : "", fontSize: 14 },
          metadata: { category: "end", isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: "start", to: "review", label: "", style: { animated: true, color: "#374151" } },
        { from: "review", to: "approve", label: "", style: { animated: true, color: "#374151" } },
        { from: "approve", to: "approved", label: "Sim", style: { animated: true, color: "#10b981" } },
        { from: "approve", to: "rejected", label: "Não", style: { animated: true, color: "#ef4444" } },
        { from: "approved", to: "end", label: "", style: { animated: true, color: "#374151" } },
        { from: "rejected", to: "review", label: "Revisar", style: { animated: true, color: "#f59e0b" } }
      ]
    };
}

/**
 * Valida e processa resposta da IA
 */
static validateAIResponse(response: string): AIFlowchartResponse {
  try {
    // Remove possíveis marcadores de código
    const cleanResponse = response
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    
    const parsed = JSON.parse(cleanResponse);
    
    // Validação básica da estrutura
    if (!parsed.nodes || !Array.isArray(parsed.nodes)) {
      throw new Error('Resposta inválida: nodes é obrigatório');
    }
    
    if (!parsed.edges || !Array.isArray(parsed.edges)) {
      throw new Error('Resposta inválida: edges é obrigatório');
    }
    
    return parsed as AIFlowchartResponse;
  } catch (error) {
    console.error('❌ Erro ao validar resposta da IA:', error);
    throw new Error(`Resposta da IA inválida: ${error instanceof Error ? error.message : 'Formato JSON inválido'}`);
  }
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
   * Gera fluxograma via API com retry automático
   */
  static async generateWithRetry(
    prompt: string, 
    options: GenerationOptions,
    maxRetries: number = 3
  ): Promise<AIFlowchartResponse> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🤖 Tentativa ${attempt}/${maxRetries} - Gerando com DeepSeek...`);
        
        const optimizedPrompt = this.buildOptimizedPrompt(prompt, options);
        const response = await this.callDeepSeekAPI(optimizedPrompt);
        const validatedData = this.validateAIResponse(response);
        
        console.log(`✅ Sucesso na tentativa ${attempt}`);
        return validatedData;
        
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
    
    throw new Error(`Falha após ${maxRetries} tentativas. Último erro: ${lastError?.message}`);
  }
}