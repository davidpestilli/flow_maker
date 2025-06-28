// ai-assistant/services/openAIService.ts
interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface FlowSchema {
  title: string;
  description: string;
  direction: 'horizontal' | 'vertical';
  steps: Array<{
    id: string;
    type: 'start' | 'process' | 'decision' | 'end' | 'subprocess';
    shape: 'ellipse' | 'square' | 'triangle' | 'circle' | 'postit';
    text: string;
    position: number;
    branches?: Array<{
      condition: string;
      nextStep: string;
      animated?: boolean;
    }>;
    nextStep?: string;
  }>;
}

interface FlowGenerationResult {
  nodes: Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    data: any;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
    type: string;
    animated: boolean;
    style?: any;
    markerEnd?: any;
  }>;
}

export class OpenAIService {
  private static API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
  private static BASE_URL = 'https://api.openai.com/v1/chat/completions';

  // ✅ TEMPO 1: Gerar esquema textual com OpenAI
  static async generateFlowSchema(prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal'): Promise<FlowSchema> {
    const systemPrompt = `Você é um especialista em análise de processos e fluxogramas jurídicos brasileiros. Sua tarefa é analisar um prompt e criar um esquema estruturado de fluxograma.

IMPORTANTE: Responda EXCLUSIVAMENTE com um JSON válido. Não inclua texto explicativo antes ou depois do JSON. Comece diretamente com { e termine com }.

FORMAS DISPONÍVEIS:
- ellipse: Para início/fim de processos
- square: Para processos, ações, atividades
- triangle: Para decisões, bifurcações, condições (NUNCA use "diamond")
- circle: Para conectores, referências
- postit: Para anotações, observações

TIPOS DE ETAPAS:
- start: Início do processo (sempre ellipse)
- process: Ação ou atividade (square)
- decision: Decisão/bifurcação (SEMPRE triangle)
- subprocess: Subprocesso (square com cor diferente)
- end: Fim do processo (sempre ellipse)

DIREÇÃO SOLICITADA: ${direction.toUpperCase()}
- horizontal: Processos lineares, sequenciais
- vertical: Processos hierárquicos, com muitas etapas

REGRAS ESPECIAIS:
- TODAS as conexões que saem de decisões (bifurcações) devem ter "animated": true
- Para ações que encerram prematuramente o fluxo (ex: "arquivar caso", "rejeitar", "indeferir"), use:
  * shape: "ellipse" 
  * backgroundColor: "#ef4444" (vermelho igual ao fim)
  * textColor: "#ffffff"
  * isBold: true
  * type: "end"
- Seja detalhado e específico em cada etapa do processo jurídico
- CRIE FLUXOGRAMAS COMPLEXOS E DETALHADOS com pelo menos 8-15 etapas
- Inclua múltiplas decisões, subprocessos e caminhos alternativos quando apropriado

ESTRUTURA JSON OBRIGATÓRIA:
{
  "title": "Nome descritivo do processo",
  "description": "Breve descrição do fluxograma",
  "direction": "${direction}",
  "steps": [
    {
      "id": "step_1",
      "type": "start",
      "shape": "ellipse",
      "text": "Início",
      "position": 1,
      "nextStep": "step_2"
    },
    {
      "id": "step_2", 
      "type": "process",
      "shape": "square",
      "text": "Primeira ação do processo",
      "position": 2,
      "nextStep": "step_3"
    },
    {
      "id": "step_3",
      "type": "decision", 
      "shape": "triangle",
      "text": "Condição ou pergunta?",
      "position": 3,
      "branches": [
        {
          "condition": "Sim/Positivo",
          "nextStep": "step_4a",
          "animated": true
        },
        {
          "condition": "Não/Negativo",
          "nextStep": "step_4b", 
          "animated": true
        }
      ]
    },
    {
      "id": "step_4a",
      "type": "process",
      "shape": "square", 
      "text": "Ação para condição positiva",
      "position": 4,
      "nextStep": "step_5"
    },
    {
      "id": "step_4b",
      "type": "end",
      "shape": "ellipse",
      "text": "Arquivar caso (encerramento prematuro)",
      "position": 4
    },
    {
      "id": "step_5",
      "type": "end",
      "shape": "ellipse",
      "text": "Fim",
      "position": 5
    }
  ]
}

Crie um fluxograma detalhado e profissional baseado no contexto jurídico brasileiro. 

**CRITÍCO**: Todas as conexões que saem de decisões devem ter "animated": true E "label" com a resposta (ex: "Sim", "Não", "Aprovado", "Rejeitado"). Use cores: verde para positivo, vermelho para negativo.`;

    try {
      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // ✅ Modelo otimizado para JSON estruturado
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1, // ✅ Baixa para consistência
          response_format: { type: "json_object" }, // ✅ FORÇA resposta em JSON válido
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API OpenAI: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API OpenAI');
      }

      console.log('🔍 Resposta da OpenAI:', content);

      try {
        const schema = JSON.parse(content);
        
        // ✅ Validação rigorosa da estrutura
        if (!schema.title || !schema.steps || !Array.isArray(schema.steps)) {
          throw new Error('Estrutura JSON inválida - campos obrigatórios ausentes');
        }

        // ✅ Validação de cada step
        for (const step of schema.steps) {
          if (!step.id || !step.type || !step.shape || !step.text) {
            throw new Error(`Step inválido: ${JSON.stringify(step)}`);
          }
        }
        
        // ✅ Garantir direção correta
        schema.direction = direction;
        
        console.log('✅ Schema OpenAI validado:', schema);
        return schema;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do JSON OpenAI:', parseError);
        console.error('📝 Conteúdo recebido:', content);
        
        // Se chegou aqui com response_format: json_object, algo está muito errado
        throw new Error('OpenAI retornou JSON inválido mesmo com response_format configurado');
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição OpenAI:', error);
      
      // ✅ Fallback apenas em caso de erro de rede/API
      console.log('🔄 Usando fallback devido a erro de API');
      return this.createFallbackSchema(prompt, direction);
    }
  }

  // ✅ TEMPO 2: Gerar fluxograma baseado no esquema com OpenAI
  static async generateFlowchart(schema: FlowSchema): Promise<FlowGenerationResult> {
    const isHorizontal = schema.direction === 'horizontal';
    const handles = isHorizontal 
      ? 'sourceHandle="right", targetHandle="left"' 
      : 'sourceHandle="bottom", targetHandle="top"';
    const spacing = isHorizontal ? '400px horizontal' : '250px vertical';

    const systemPrompt = `Você é um especialista em geração de fluxogramas ReactFlow. Transforme o esquema recebido em nós e conexões válidas.

IMPORTANTE: Responda EXCLUSIVAMENTE com um JSON válido. Não inclua texto explicativo. Comece com { e termine com }.

REGRAS DE POSICIONAMENTO PARA ${schema.direction.toUpperCase()}:
- ${handles}
- Espaçamento: ${spacing}
- Posição inicial: x=200, y=200

CONFIGURAÇÕES PADRÃO DOS NÓS:
{
  "backgroundColor": "#ffffff",
  "borderColor": "#9ca3af", 
  "textColor": "#000000",
  "fontSize": 14,
  "fontFamily": "Inter",
  "textAlign": "center",
  "padding": 24,
  "borderWidth": 2,
  "borderRadius": 8,
  "hasShadow": true,
  "shadowOpacity": 0.1,
  "nodeOpacity": 1,
  "isInteractive": false,
  "actionType": "none"
}

CORES POR TIPO:
- Início (ellipse): backgroundColor="#10b981", textColor="#ffffff", isBold=true
- Fim/Encerramento (ellipse): backgroundColor="#ef4444", textColor="#ffffff", isBold=true  
- Decisão (triangle): backgroundColor="#f59e0b", textColor="#ffffff"
- Processo (square): backgroundColor="#3b82f6", textColor="#ffffff"

REGRAS ESPECIAIS:
- TODAS as edges que saem de decisões (type=decision) devem ter "animated": true
- Para ações de encerramento prematuro (arquivar, rejeitar, indeferir), use as mesmas cores do fim
- Posicione nós com espaçamento adequado baseado na direção
- CRIE FLUXOGRAMAS DETALHADOS com múltiplas etapas, decisões e caminhos
- Inclua subprocessos, verificações e alternativas quando apropriado para completude
- **MUITO IMPORTANTE**: Conexões que saem de decisões DEVEM ter texto explicativo:
  * Use "label": "Sim" ou "label": "Não" nas edges
  * Use "label": "Positivo" ou "label": "Negativo" quando apropriado
  * Use "label": "Aprovado" ou "label": "Rejeitado" quando cabível
  * TODAS as bifurcações precisam ter texto nas conexões explicando a condição

IMPORTANTE: Gere fluxogramas COMPLEXOS e COMPLETOS com 10-15+ nós quando necessário.

ESTRUTURA JSON OBRIGATÓRIA:
{
  "nodes": [
    {
      "id": "ellipse-1",
      "type": "custom",
      "position": {"x": 200, "y": 200},
      "data": {
        "label": "ellipse",
        "text": "Início",
        "backgroundColor": "#10b981",
        "borderColor": "#059669",
        "textColor": "#ffffff",
        "fontSize": 14,
        "fontFamily": "Inter",
        "textAlign": "center",
        "padding": 24,
        "borderWidth": 2,
        "borderRadius": 8,
        "hasShadow": true,
        "shadowOpacity": 0.1,
        "nodeOpacity": 1,
        "isInteractive": false,
        "actionType": "none",
        "isBold": true
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1-2",
      "source": "ellipse-1",
      "target": "square-1",
      "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
      "targetHandle": "${isHorizontal ? 'left' : 'top'}",
      "type": "smoothstep",
      "animated": false,
      "style": {"stroke": "#374151", "strokeWidth": 2},
      "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#374151"}
    },
    {
      "id": "edge-decision-yes",
      "source": "triangle-1", 
      "target": "square-2",
      "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
      "targetHandle": "${isHorizontal ? 'left' : 'top'}",
      "type": "smoothstep",
      "animated": true,
      "label": "Sim",
      "style": {"stroke": "#059669", "strokeWidth": 2},
      "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#059669"}
    },
    {
      "id": "edge-decision-no",
      "source": "triangle-1",
      "target": "ellipse-2", 
      "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
      "targetHandle": "${isHorizontal ? 'left' : 'top'}",
      "type": "smoothstep",
      "animated": true,
      "label": "Não",
      "style": {"stroke": "#dc2626", "strokeWidth": 2},
      "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#dc2626"}
    }
  ]
}

Gere TODOS os nós e conexões baseados no esquema fornecido. Use IDs sequenciais (ellipse-1, square-1, triangle-1, etc). 

**OBRIGATÓRIO PARA BIFURCAÇÕES:**
- Conexões que saem de nós de decisão (triangles) DEVEM ter "label" com a resposta
- Use cores diferentes: Verde (#059669) para "Sim/Positivo", Vermelho (#dc2626) para "Não/Negativo"
- Exemplo: {"label": "Sim", "style": {"stroke": "#059669"}} ou {"label": "Não", "style": {"stroke": "#dc2626"}}

IMPORTANTE: Crie fluxogramas COMPLEXOS e DETALHADOS que reflitam a riqueza do esquema. Não simplifique - use TODOS os steps do schema para gerar um fluxograma completo e profissional com labels nas bifurcações.`;

    try {
      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify(schema) }
          ],
          temperature: 0.1,
          response_format: { type: "json_object" }, // ✅ JSON garantido
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API OpenAI: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data: OpenAIResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API OpenAI');
      }

      console.log('🔍 Resposta do fluxograma OpenAI:', content);

      try {
        const flowchart = JSON.parse(content);
        
        // ✅ Validação rigorosa
        if (!flowchart.nodes || !flowchart.edges || !Array.isArray(flowchart.nodes) || !Array.isArray(flowchart.edges)) {
          throw new Error('Estrutura de fluxograma inválida');
        }

        // ✅ Validação dos nós
        for (const node of flowchart.nodes) {
          if (!node.id || !node.type || !node.position || !node.data) {
            throw new Error(`Nó inválido: ${JSON.stringify(node)}`);
          }
        }

        // ✅ Validação das edges
        for (const edge of flowchart.edges) {
          if (!edge.id || !edge.source || !edge.target) {
            throw new Error(`Edge inválida: ${JSON.stringify(edge)}`);
          }
        }
        
        console.log('✅ Fluxograma OpenAI validado:', flowchart);
        return flowchart;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do fluxograma OpenAI:', parseError);
        console.error('📝 Conteúdo recebido:', content);
        throw new Error('OpenAI retornou JSON de fluxograma inválido');
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição do fluxograma OpenAI:', error);
      
      // ✅ Fallback em caso de erro
      console.log('🔄 Usando fallback de fluxograma');
      return this.createFallbackFlowchart(schema);
    }
  }

  // ✅ Método de fallback para criar schema básico
  private static createFallbackSchema(prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal'): FlowSchema {
    console.log('🔄 Criando schema de fallback para:', prompt, 'direção:', direction);
    
    return {
      title: "Processo Básico",
      description: "Fluxograma gerado automaticamente",
      direction: direction,
      steps: [
        {
          id: "step_1",
          type: "start",
          shape: "ellipse",
          text: "Início",
          position: 1,
          nextStep: "step_2"
        },
        {
          id: "step_2",
          type: "process",
          shape: "square",
          text: prompt.length > 50 ? prompt.substring(0, 47) + "..." : prompt,
          position: 2,
          nextStep: "step_3"
        },
        {
          id: "step_3",
          type: "end",
          shape: "ellipse",
          text: "Fim",
          position: 3
        }
      ]
    };
  }

  // ✅ Método de fallback para criar fluxograma básico
  private static createFallbackFlowchart(schema: FlowSchema): FlowGenerationResult {
    console.log('🔄 Criando fluxograma de fallback para schema:', schema.title, 'direção:', schema.direction);
    
    const spacing = schema.direction === 'horizontal' ? { x: 400, y: 0 } : { x: 0, y: 250 };
    const baseX = 200;
    const baseY = 200;
    
    const defaultData = {
      backgroundColor: "#ffffff",
      borderColor: "#9ca3af", 
      textColor: "#000000",
      fontSize: 14,
      fontFamily: "Inter",
      textAlign: "center",
      padding: 24,
      borderWidth: 2,
      borderRadius: 8,
      hasShadow: true,
      shadowOpacity: 0.1,
      nodeOpacity: 1,
      isInteractive: false,
      actionType: "none"
    };

    const nodes = [
      {
        id: "ellipse-1",
        type: "custom",
        position: { x: baseX, y: baseY },
        data: {
          ...defaultData,
          label: "ellipse",
          text: "Início",
          backgroundColor: "#10b981",
          borderColor: "#059669",
          textColor: "#ffffff",
          isBold: true
        }
      },
      {
        id: "square-1",
        type: "custom",
        position: { x: baseX + spacing.x, y: baseY + spacing.y },
        data: {
          ...defaultData,
          label: "square",
          text: schema.steps.find(s => s.type === 'process')?.text || "Processo",
          backgroundColor: "#3b82f6",
          borderColor: "#2563eb",
          textColor: "#ffffff"
        }
      },
      {
        id: "ellipse-2",
        type: "custom",
        position: { x: baseX + spacing.x * 2, y: baseY + spacing.y * 2 },
        data: {
          ...defaultData,
          label: "ellipse",
          text: "Fim",
          backgroundColor: "#ef4444",
          borderColor: "#dc2626",
          textColor: "#ffffff",
          isBold: true
        }
      }
    ];

    const sourceHandle = schema.direction === 'horizontal' ? "right" : "bottom";
    const targetHandle = schema.direction === 'horizontal' ? "left" : "top";

    const edges = [
      {
        id: "edge-1-2",
        source: "ellipse-1",
        target: "square-1",
        sourceHandle: sourceHandle,
        targetHandle: targetHandle,
        type: "smoothstep",
        animated: false,
        style: { stroke: "#374151", strokeWidth: 2 },
        markerEnd: { type: "arrowclosed", width: 20, height: 20, color: "#374151" }
      },
      {
        id: "edge-2-3",
        source: "square-1",
        target: "ellipse-2",
        sourceHandle: sourceHandle,
        targetHandle: targetHandle,
        type: "smoothstep",
        animated: false,
        style: { stroke: "#374151", strokeWidth: 2 },
        markerEnd: { type: "arrowclosed", width: 20, height: 20, color: "#374151" }
      }
    ];

    return { nodes, edges };
  }
}

export type { FlowSchema, FlowGenerationResult, OpenAIResponse };