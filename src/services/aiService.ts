// aiService.ts - Serviço para integração com DeepSeek API

import type { Node, Edge } from 'reactflow';
import { MarkerType } from 'reactflow';

interface GenerationOptions {
  includeDecisions: boolean;
  detectLoops: boolean;
  useThematicColors: boolean;
  addIcons: boolean;
  complexity: 'simple' | 'medium' | 'complex';
  style: 'professional' | 'creative' | 'minimal';
}

interface AIFlowchartResponse {
  title: string;
  description: string;
  nodes: AINode[];
  edges: AIEdge[];
}

interface AINode {
  id: string;
  type: 'rectangle' | 'circle' | 'ellipse' | 'triangle';
  label: string;
  position: { x: number; y: number };
  style: {
    backgroundColor: string;
    textColor: string;
    icon: string;
    fontSize: number;
  };
  metadata: {
    category: 'start' | 'process' | 'decision' | 'end' | 'data';
    isInteractive: boolean;
  };
}

interface AIEdge {
  from: string;
  to: string;
  label: string;
  style: {
    animated: boolean;
    color: string;
  };
}

export class AIFlowchartService {
  
  /**
   * Gera um fluxograma usando DeepSeek API
   */
  static async generateFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<{ nodes: Node[]; edges: Edge[]; title: string }> {
    
    try {
      // 1. Construir prompt otimizado
      const optimizedPrompt = this.buildOptimizedPrompt(prompt, options);
      
      // 2. Chamar DeepSeek API
      const aiResponse = await this.callDeepSeekAPI(optimizedPrompt);
      
      // 3. Validar e processar resposta
      const validatedData = this.validateAIResponse(aiResponse);
      
      // 4. Converter para formato ReactFlow
      const result = this.convertToReactFlow(validatedData);
      
      return result;
      
    } catch (error) {
      console.error('Erro na geração AI:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      throw new Error(`Falha na geração: ${errorMessage}`);
    }
  }

  /**
   * Constrói prompt otimizado baseado nas opções
   */
private static buildOptimizedPrompt(prompt: string, options: GenerationOptions): string {
  const systemPrompt = `Você é um especialista em criar fluxogramas profissionais.

RETORNE APENAS JSON VÁLIDO seguindo esta estrutura EXATA:

{
  "title": "Nome do fluxograma",
  "description": "Breve descrição",
  "nodes": [
    {
      "id": "id_unico",
      "type": "rectangle|circle|ellipse|triangle",
      "label": "Texto do nó",
      "position": {"x": 250, "y": 100},
      "style": {
        "backgroundColor": "#3b82f6",
        "textColor": "#ffffff",
        "icon": "🚀",
        "fontSize": 14
      },
      "metadata": {
        "category": "start|process|decision|end|data",
        "isInteractive": false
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

REGRAS:
- Use cores: início/fim=#10b981, processo=#3b82f6, decisão=#f59e0b, erro=#ef4444
- Formas: início/fim=ellipse, processo=rectangle, decisão=triangle
- Posições: espaçamento 250px horizontal, 150px vertical
- ${options.addIcons ? 'Inclua ícones apropriados' : 'Não use ícones'}
- ${options.includeDecisions ? 'Inclua nós de decisão quando apropriado' : 'Evite nós de decisão'}
- Complexidade: ${options.complexity === 'simple' ? 'máximo 5 elementos' : options.complexity === 'medium' ? '5-15 elementos' : '15+ elementos'}
- Textos dos nós: máximo 25 caracteres, seja conciso e claro
- Use abreviações quando necessário: "Validar" em vez de "Validação de dados"
- Prefira verbos no infinitivo: "Processar", "Validar", "Enviar"

IMPORTANTE: Retorne APENAS o JSON, sem explicações ou markdown.`;

  const userPrompt = `Crie um fluxograma para: ${prompt}`;

  return `${systemPrompt}\n\nUsuário: ${userPrompt}`;
}

  /**
   * Chama a API do DeepSeek
   */
private static async callDeepSeekAPI(prompt: string): Promise<string> {
  const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;

  if (!API_KEY) {
    throw new Error('VITE_DEEPSEEK_API_KEY não configurada');
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`, // ✅ Igual ao seu
        "Content-Type": "application/json", // ✅ Igual ao seu
      },
      body: JSON.stringify({
        model: "deepseek-chat", // ✅ Igual ao seu
        temperature: 0.3, // Mais baixa para respostas consistentes
        messages: [
          { 
            role: "system", 
            content: "Você é um especialista em criar fluxogramas profissionais. Retorne APENAS JSON válido conforme especificado." 
          },
          { 
            role: "user", 
            content: prompt 
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
      throw new Error(`API Error ${response.status}: ${errorData.error || errorData.message || 'Falha na requisição'}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Resposta da API inválida - formato inesperado');
    }

    return data.choices[0].message.content;

  } catch (error) {
    // Tratar diferentes tipos de erro
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Erro de conexão com a API DeepSeek - verifique sua internet');
    }
    
    throw error; // Re-throw outros erros
  }
}

  /**
   * Valida e processa resposta da IA
   */
  private static validateAIResponse(response: string): AIFlowchartResponse {
    try {
      // Limpar resposta (remover markdown se houver)
      const cleanResponse = response
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const data = JSON.parse(cleanResponse);

      // Validações obrigatórias
      if (!data.title || typeof data.title !== 'string') {
        throw new Error('Campo "title" obrigatório');
      }

      if (!Array.isArray(data.nodes) || data.nodes.length === 0) {
        throw new Error('Campo "nodes" deve ser array não vazio');
      }

      if (!Array.isArray(data.edges)) {
        throw new Error('Campo "edges" deve ser array');
      }

      // Validar estrutura dos nós
      for (const node of data.nodes) {
        if (!node.id || !node.type || !node.label) {
          throw new Error('Nó inválido: faltam campos obrigatórios');
        }

        if (!['rectangle', 'circle', 'ellipse', 'triangle'].includes(node.type)) {
          throw new Error(`Tipo de nó inválido: ${node.type}`);
        }

        if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
          throw new Error('Posição do nó inválida');
        }
      }

      // Validar estrutura das edges
      for (const edge of data.edges) {
        if (!edge.from || !edge.to) {
          throw new Error('Edge inválida: faltam from/to');
        }

        // Verificar se os IDs existem nos nós
        const nodeIds = data.nodes.map((n: AINode) => n.id);
        if (!nodeIds.includes(edge.from) || !nodeIds.includes(edge.to)) {
          throw new Error(`Edge referencia nó inexistente: ${edge.from} -> ${edge.to}`);
        }
      }

      return data as AIFlowchartResponse;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      throw new Error(`JSON inválido: ${errorMessage}`);
    }
  }

  /**
   * Converte resposta da IA para formato ReactFlow
   */
private static convertToReactFlow(aiData: AIFlowchartResponse): {
  nodes: Node[];
  edges: Edge[];
  title: string;
} {
  const nodes = aiData.nodes.map((node: AINode) => ({
    id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: 'custom' as const,
    position: node.position,
    data: {
      label: node.type,
      text: node.label,
      backgroundColor: node.style?.backgroundColor || '#3b82f6',
      borderColor: this.getBorderColor(node.style?.backgroundColor || '#3b82f6'),
      textColor: node.style?.textColor || '#ffffff',
      fontSize: node.style?.fontSize || 14,
      fontFamily: 'Inter',
      textAlign: 'center' as const,
      isBold: false,
      isItalic: false,
      isStrikethrough: false,
      nodeWidth: 'auto' as const,
      nodeHeight: 'auto' as const,
      padding: 16,
      borderWidth: 2,
      borderRadius: 8,
      hasShadow: true,
      shadowOpacity: 0.1,
      nodeOpacity: 1,
      selectedIcon: node.style?.icon || '',
      isInteractive: node.metadata?.isInteractive || false,
      actionType: 'none' as const,
      linkedFlowId: '',
      customContent: {},
      // Metadados para referência
      _aiNodeId: node.id,
      _aiCategory: node.metadata?.category || 'process'
    }
  }));

  const edges = aiData.edges.map((edge: AIEdge) => {
    const sourceNode = nodes.find(n => n.data._aiNodeId === edge.from);
    const targetNode = nodes.find(n => n.data._aiNodeId === edge.to);

    return {
      id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      source: sourceNode?.id || '',
      target: targetNode?.id || '',
      sourceHandle: null,
      targetHandle: null,
      type: 'smoothstep' as const,
      animated: edge.style?.animated !== false,
      label: edge.label || '',
      style: {
        stroke: edge.style?.color || '#374151',
        strokeWidth: 2,
        opacity: 1
      },
      // ✅ CORREÇÃO PRINCIPAL - Usar MarkerType.ArrowClosed
      markerEnd: {
        type: MarkerType.ArrowClosed, // 👈 CORRIGIDO
        width: 20,
        height: 20,
        color: edge.style?.color || '#374151'
      },
      data: {
        originalStroke: edge.style?.color || '#374151',
        originalStrokeWidth: 2,
        originalOpacity: 1,
        originalType: 'smoothstep',
        originalAnimated: edge.style?.animated !== false,
        originalMarkerEnd: {
          type: MarkerType.ArrowClosed, // 👈 CORRIGIDO
          width: 20,
          height: 20,
          color: edge.style?.color || '#374151'
        },
        originalLabelStyle: { fill: edge.style?.color || '#374151' }
      }
    };
  });

  return {
    nodes,
    edges,
    title: aiData.title
  };
}

  /**
   * Calcula cor da borda baseada na cor de fundo
   */
  private static getBorderColor(backgroundColor: string): string {
    const colorMap: { [key: string]: string } = {
      '#10b981': '#059669', // Verde
      '#3b82f6': '#1d4ed8', // Azul  
      '#f59e0b': '#d97706', // Amarelo
      '#ef4444': '#dc2626', // Vermelho
      '#8b5cf6': '#7c3aed', // Roxo
      '#ec4899': '#be185d', // Rosa
      '#06b6d4': '#0891b2', // Ciano
      '#6b7280': '#374151', // Cinza
      '#374151': '#1f2937'  // Cinza escuro
    };
    return colorMap[backgroundColor] || '#1d4ed8';
  }

  /**
   * Testa a conectividade com a API
   */
  static async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const testPrompt = `Você é um especialista em fluxogramas. Retorne APENAS este JSON:
{
  "title": "Teste de Conexão",
  "description": "Fluxo de teste",
  "nodes": [
    {
      "id": "test",
      "type": "rectangle",
      "label": "Teste",
      "position": {"x": 100, "y": 100},
      "style": {"backgroundColor": "#3b82f6", "textColor": "#ffffff", "icon": "✅", "fontSize": 14},
      "metadata": {"category": "process", "isInteractive": false}
    }
  ],
  "edges": []
}`;

      await this.callDeepSeekAPI(testPrompt);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  /**
   * Fallback usando template local se API falhar
   */
  static async generateFallbackFlowchart(
    prompt: string, 
    options: GenerationOptions
  ): Promise<{ nodes: Node[]; edges: Edge[]; title: string }> {
    
    console.log('Usando fallback local para prompt:', prompt);
    
    // Análise simples do prompt para determinar tipo de fluxo
    const isLoginFlow = prompt.toLowerCase().includes('login') || prompt.toLowerCase().includes('autenticação');
    const isPaymentFlow = prompt.toLowerCase().includes('pagamento') || prompt.toLowerCase().includes('compra');
    const isApprovalFlow = prompt.toLowerCase().includes('aprovação') || prompt.toLowerCase().includes('validação');
    
    let templateNodes: Partial<AINode>[] = [];
    let templateEdges: Partial<AIEdge>[] = [];
    let title = '';

    if (isLoginFlow) {
      title = 'Sistema de Login';
      templateNodes = [
        {
          id: 'start',
          type: 'ellipse',
          label: 'Início',
          position: { x: 250, y: 50 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '🚀', fontSize: 14 },
          metadata: { category: 'start', isInteractive: false }
        },
        {
          id: 'show_form',
          type: 'rectangle',
          label: 'Exibir Formulário',
          position: { x: 250, y: 200 },
          style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '📝', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        }
      ];
      
      if (options.includeDecisions) {
        templateNodes.push({
          id: 'validate',
          type: 'triangle',
          label: 'Credenciais válidas?',
          position: { x: 250, y: 350 },
          style: { backgroundColor: '#f59e0b', textColor: '#ffffff', icon: '❓', fontSize: 14 },
          metadata: { category: 'decision', isInteractive: false }
        });
        
        templateNodes.push({
          id: 'success',
          type: 'ellipse',
          label: 'Acesso Liberado',
          position: { x: 100, y: 500 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '✅', fontSize: 14 },
          metadata: { category: 'end', isInteractive: false }
        });
        
        templateNodes.push({
          id: 'error',
          type: 'rectangle',
          label: 'Mostrar Erro',
          position: { x: 400, y: 500 },
          style: { backgroundColor: '#ef4444', textColor: '#ffffff', icon: '❌', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        });
      }
      
      templateEdges = [
        { from: 'start', to: 'show_form', label: '', style: { animated: true, color: '#374151' } },
        { from: 'show_form', to: 'validate', label: '', style: { animated: true, color: '#374151' } },
        { from: 'validate', to: 'success', label: 'Sim', style: { animated: true, color: '#374151' } },
        { from: 'validate', to: 'error', label: 'Não', style: { animated: true, color: '#374151' } },
        { from: 'error', to: 'show_form', label: 'Tentar novamente', style: { animated: true, color: '#374151' } }
      ];
      
    } else if (isPaymentFlow) {
      title = 'Processo de Pagamento';
      templateNodes = [
        {
          id: 'start',
          type: 'ellipse',
          label: 'Iniciar Pagamento',
          position: { x: 250, y: 50 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '💳', fontSize: 14 },
          metadata: { category: 'start', isInteractive: false }
        },
        {
          id: 'select_method',
          type: 'rectangle',
          label: 'Selecionar Método',
          position: { x: 250, y: 200 },
          style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '💰', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        },
        {
          id: 'process_payment',
          type: 'rectangle',
          label: 'Processar Pagamento',
          position: { x: 250, y: 350 },
          style: { backgroundColor: '#8b5cf6', textColor: '#ffffff', icon: '⚙️', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        }
      ];
      
      if (options.includeDecisions) {
        templateNodes.push({
          id: 'payment_ok',
          type: 'triangle',
          label: 'Pagamento aprovado?',
          position: { x: 250, y: 500 },
          style: { backgroundColor: '#f59e0b', textColor: '#ffffff', icon: '❓', fontSize: 14 },
          metadata: { category: 'decision', isInteractive: false }
        });
      }
      
      templateEdges = [
        { from: 'start', to: 'select_method', label: '', style: { animated: true, color: '#374151' } },
        { from: 'select_method', to: 'process_payment', label: '', style: { animated: true, color: '#374151' } },
        { from: 'process_payment', to: 'payment_ok', label: '', style: { animated: true, color: '#374151' } }
      ];

    } else if (isApprovalFlow) {
      // ✅ NOVO: Template para fluxos de aprovação
      title = 'Processo de Aprovação';
      templateNodes = [
        {
          id: 'start',
          type: 'ellipse',
          label: 'Solicitação',
          position: { x: 250, y: 50 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '📋', fontSize: 14 },
          metadata: { category: 'start', isInteractive: false }
        },
        {
          id: 'review',
          type: 'rectangle',
          label: 'Análise Inicial',
          position: { x: 250, y: 200 },
          style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '🔍', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        },
        {
          id: 'approve_decision',
          type: 'triangle',
          label: 'Aprovar?',
          position: { x: 250, y: 350 },
          style: { backgroundColor: '#f59e0b', textColor: '#ffffff', icon: '❓', fontSize: 14 },
          metadata: { category: 'decision', isInteractive: false }
        },
        {
          id: 'approved',
          type: 'ellipse',
          label: 'Aprovado',
          position: { x: 100, y: 500 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '✅', fontSize: 14 },
          metadata: { category: 'end', isInteractive: false }
        },
        {
          id: 'rejected',
          type: 'ellipse',
          label: 'Rejeitado',
          position: { x: 400, y: 500 },
          style: { backgroundColor: '#ef4444', textColor: '#ffffff', icon: '❌', fontSize: 14 },
          metadata: { category: 'end', isInteractive: false }
        }
      ];
      
      templateEdges = [
        { from: 'start', to: 'review', label: '', style: { animated: true, color: '#374151' } },
        { from: 'review', to: 'approve_decision', label: '', style: { animated: true, color: '#374151' } },
        { from: 'approve_decision', to: 'approved', label: 'Sim', style: { animated: true, color: '#374151' } },
        { from: 'approve_decision', to: 'rejected', label: 'Não', style: { animated: true, color: '#374151' } }
      ];
      
    } else {
      // Template genérico - continua igual
      title = 'Processo Personalizado';
      templateNodes = [
        {
          id: 'start',
          type: 'ellipse',
          label: 'Início',
          position: { x: 250, y: 50 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '🚀', fontSize: 14 },
          metadata: { category: 'start', isInteractive: false }
        },
        {
          id: 'process',
          type: 'rectangle',
          label: 'Processar',
          position: { x: 250, y: 200 },
          style: { backgroundColor: '#3b82f6', textColor: '#ffffff', icon: '⚙️', fontSize: 14 },
          metadata: { category: 'process', isInteractive: false }
        },
        {
          id: 'end',
          type: 'ellipse',
          label: 'Fim',
          position: { x: 250, y: 350 },
          style: { backgroundColor: '#10b981', textColor: '#ffffff', icon: '✅', fontSize: 14 },
          metadata: { category: 'end', isInteractive: false }
        }
      ];
      
      templateEdges = [
        { from: 'start', to: 'process', label: '', style: { animated: true, color: '#374151' } },
        { from: 'process', to: 'end', label: '', style: { animated: true, color: '#374151' } }
      ];
    }

    // Aplicar ajustes baseados nas opções
    if (!options.addIcons) {
      templateNodes.forEach(node => {
        if (node.style) node.style.icon = '';
      });
    }

    if (options.style === 'creative') {
      templateNodes.forEach(node => {
        if (node.style) {
          // Cores mais vibrantes para estilo criativo
          if (node.style.backgroundColor === '#3b82f6') node.style.backgroundColor = '#8b5cf6';
          if (node.style.backgroundColor === '#10b981') node.style.backgroundColor = '#ec4899';
        }
      });
    } else if (options.style === 'minimal') {
      templateNodes.forEach(node => {
        if (node.style) {
          // Cores neutras para estilo minimal
          node.style.backgroundColor = '#6b7280';
        }
      });
    }

    // Converter para formato ReactFlow
    const mockAIData: AIFlowchartResponse = {
      title,
      description: `Fluxo gerado para: ${prompt.slice(0, 50)}...`,
      nodes: templateNodes as AINode[],
      edges: templateEdges as AIEdge[]
    };

    return this.convertToReactFlow(mockAIData);
  }
}

// Função utilitária para uso fácil
export async function generateAIFlowchart(
  prompt: string, 
  options: GenerationOptions,
  useFallback: boolean = true
): Promise<{ nodes: Node[]; edges: Edge[]; title: string }> {
  
  try {
    // Tentar API primeiro
    return await AIFlowchartService.generateFlowchart(prompt, options);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.warn('API falhou, usando fallback:', errorMessage);
    
    if (useFallback) {
      // Usar fallback local
      return await AIFlowchartService.generateFallbackFlowchart(prompt, options);
    } else {
      throw error;
    }
  }
}

// Constantes para configuração
export const AI_CONFIG = {
  API_URL: 'https://api.deepseek.com/v1/chat/completions',
  MODEL: 'deepseek-chat',
  DEFAULT_TEMPERATURE: 0.3,
  DEFAULT_MAX_TOKENS: 3000,
  TIMEOUT_MS: 30000
} as const;

// Tipos exportados para uso em outros arquivos
export type { GenerationOptions, AIFlowchartResponse, AINode, AIEdge };