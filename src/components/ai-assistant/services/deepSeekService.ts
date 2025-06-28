interface DeepSeekResponse {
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

export class DeepSeekService {
  private static API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
  private static BASE_URL = 'https://api.deepseek.com/chat/completions';

  // TEMPO 1: Gerar esquema textual
  static async generateFlowSchema(prompt: string): Promise<FlowSchema> {
    const systemPrompt = `Você é um especialista em análise de processos e fluxogramas. Sua tarefa é analisar um prompt e criar um esquema estruturado de fluxograma.

FORMAS DISPONÍVEIS (NÃO EXISTE DIAMOND):
- ellipse: Para início/fim de processos
- square: Para processos, ações, atividades
- triangle: Para decisões, bifurcações, condições (NUNCA diamond)
- circle: Para conectores, referências
- postit: Para anotações, observações

TIPOS DE ETAPAS:
- start: Início do processo (sempre ellipse)
- process: Ação ou atividade (square)
- decision: Decisão/bifurcação (SEMPRE triangle, NUNCA diamond)
- subprocess: Subprocesso (square com cor diferente)
- end: Fim do processo (sempre ellipse)

DIREÇÃO:
- horizontal: Para processos lineares, sequenciais
- vertical: Para processos hierárquicos, com muitas etapas

IMPORTANTE: Responda APENAS com um JSON válido, sem texto adicional antes ou depois. Use SEMPRE triangle para decisões, NUNCA diamond. O JSON deve seguir exatamente esta estrutura:

{
  "title": "Nome do processo",
  "description": "Breve descrição",
  "direction": "horizontal",
  "steps": [
    {
      "id": "step_1",
      "type": "start",
      "shape": "ellipse", 
      "text": "Início",
      "position": 1
    },
    {
      "id": "step_2",
      "type": "process",
      "shape": "square",
      "text": "Descrição da ação",
      "position": 2,
      "nextStep": "step_3"
    },
    {
      "id": "step_3", 
      "type": "decision",
      "shape": "triangle",
      "text": "Pergunta de decisão?",
      "position": 3,
      "branches": [
        {
          "condition": "Sim",
          "nextStep": "step_4a",
          "animated": true
        },
        {
          "condition": "Não", 
          "nextStep": "step_4b",
          "animated": false
        }
      ]
    },
    {
      "id": "step_4a",
      "type": "process",
      "shape": "square",
      "text": "Ação para Sim",
      "position": 4,
      "nextStep": "step_5"
    },
    {
      "id": "step_4b",
      "type": "process",
      "shape": "square",
      "text": "Ação para Não",
      "position": 4,
      "nextStep": "step_5"
    },
    {
      "id": "step_5",
      "type": "end",
      "shape": "ellipse",
      "text": "Fim",
      "position": 5
    }
  ]
}`;

    try {
      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.1, // Muito baixa para mais consistência
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro na API DeepSeek: ${response.status} - ${response.statusText}`);
      }

      const data: DeepSeekResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API DeepSeek');
      }

      console.log('🔍 Resposta bruta da API:', content);

      // Tentar extrair JSON da resposta (remover texto antes/depois)
      let jsonContent = content.trim();
      
      // Encontrar o início e fim do JSON
      const jsonStart = jsonContent.indexOf('{');
      const jsonEnd = jsonContent.lastIndexOf('}') + 1;
      
      if (jsonStart === -1 || jsonEnd === 0) {
        throw new Error('Nenhum JSON encontrado na resposta da IA');
      }
      
      jsonContent = jsonContent.substring(jsonStart, jsonEnd);
      
      console.log('🔍 JSON extraído:', jsonContent);
      
      try {
        const schema = JSON.parse(jsonContent);
        
        // Validar estrutura básica
        if (!schema.title || !schema.steps || !Array.isArray(schema.steps)) {
          throw new Error('Estrutura JSON inválida - faltam campos obrigatórios');
        }
        
        // Garantir que direction seja válido
        if (!schema.direction || !['horizontal', 'vertical'].includes(schema.direction)) {
          schema.direction = 'horizontal'; // fallback
        }
        
        console.log('✅ Schema validado:', schema);
        return schema;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do JSON:', parseError);
        console.error('📝 Conteúdo que falhou:', jsonContent);
        
        // Fallback: criar schema básico
        return this.createFallbackSchema(prompt);
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição:', error);
      // Fallback: criar schema básico
      return this.createFallbackSchema(prompt);
    }
  }

  // Método de fallback para criar schema básico
  private static createFallbackSchema(prompt: string): FlowSchema {
    console.log('🔄 Criando schema de fallback para:', prompt);
    
    return {
      title: "Processo Básico",
      description: "Fluxograma gerado automaticamente",
      direction: "horizontal",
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

  // TEMPO 2: Gerar fluxograma baseado no esquema
  static async generateFlowchart(schema: FlowSchema): Promise<FlowGenerationResult> {
    const systemPrompt = `Você é um especialista em geração de fluxogramas ReactFlow. Receba um esquema e gere nós e conexões.

REGRAS DE POSICIONAMENTO:
- ${schema.direction === 'horizontal' ? 'Horizontal: sourceHandle="right", targetHandle="left"' : 'Vertical: sourceHandle="bottom", targetHandle="top"'}
- Espaçamento: ${schema.direction === 'horizontal' ? '400px horizontal' : '250px vertical'}
- Início em posição base: x=200, y=200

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

CORES ESPECIAIS:
- Início (ellipse): backgroundColor="#10b981", textColor="#ffffff", isBold=true
- Fim (ellipse): backgroundColor="#ef4444", textColor="#ffffff", isBold=true  
- Decisão (triangle): backgroundColor="#f59e0b", textColor="#ffffff"
- Processo normal: backgroundColor="#3b82f6", textColor="#ffffff"

IMPORTANTE: Responda APENAS com um JSON válido, sem texto adicional. Use SEMPRE "triangle" para decisões, NUNCA "diamond":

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
        "textColor": "#ffffff",
        "isBold": true
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1-2",
      "source": "ellipse-1",
      "target": "square-1",
      "sourceHandle": "right",
      "targetHandle": "left",
      "type": "smoothstep",
      "animated": false,
      "style": {"stroke": "#374151", "strokeWidth": 2},
      "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#374151"}
    }
  ]
}`;

    try {
      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify(schema) }
          ],
          temperature: 0.1, // Muito baixa para consistência
          max_tokens: 6000, // ✅ AUMENTADO para fluxogramas grandes
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro na API DeepSeek: ${response.status} - ${response.statusText}`);
      }

      const data: DeepSeekResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API DeepSeek');
      }

      console.log('🔍 Resposta bruta do fluxograma:', content);

      // Tentar extrair JSON da resposta
      let jsonContent = content.trim();
      
      const jsonStart = jsonContent.indexOf('{');
      const jsonEnd = jsonContent.lastIndexOf('}') + 1;
      
      if (jsonStart === -1 || jsonEnd === 0) {
        throw new Error('Nenhum JSON encontrado na resposta da IA');
      }
      
      jsonContent = jsonContent.substring(jsonStart, jsonEnd);
      
      console.log('🔍 JSON do fluxograma extraído:', jsonContent);
      
      try {
        const flowchart = JSON.parse(jsonContent);
        
        // Validar estrutura básica
        if (!flowchart.nodes || !flowchart.edges || !Array.isArray(flowchart.nodes) || !Array.isArray(flowchart.edges)) {
          throw new Error('Estrutura JSON inválida - faltam nodes ou edges');
        }
        
        console.log('✅ Fluxograma validado:', flowchart);
        return flowchart;
        
      } catch (parseError) {
        console.error('❌ Erro ao fazer parse do JSON do fluxograma:', parseError);
        console.error('📝 Conteúdo que falhou:', jsonContent);
        
        // ✅ NOVA VERIFICAÇÃO: Tentar reparar JSON incompleto
        if (jsonContent.includes('"edges":[') && !jsonContent.endsWith(']}')) {
          console.log('🔧 Tentando reparar JSON truncado...');
          
          // Tentar completar o JSON básico
          let repairedJson = jsonContent;
          
          // Se termina com uma vírgula, remover
          if (repairedJson.endsWith(',')) {
            repairedJson = repairedJson.slice(0, -1);
          }
          
          // Se não fecha o array edges, fechar
          if (!repairedJson.includes(']}')) {
            repairedJson += ']}';
          }
          
          try {
            const repairedFlowchart = JSON.parse(repairedJson);
            console.log('✅ JSON reparado com sucesso!');
            return repairedFlowchart;
          } catch (repairError) {
            console.error('❌ Reparo falhou:', repairError);
          }
        }
        
        // Fallback: criar fluxograma básico
        return this.createFallbackFlowchart(schema);
      }
      
    } catch (error) {
      console.error('❌ Erro na requisição do fluxograma:', error);
      // Fallback: criar fluxograma básico
      return this.createFallbackFlowchart(schema);
    }
  }

  // Método de fallback para criar fluxograma básico
  private static createFallbackFlowchart(schema: FlowSchema): FlowGenerationResult {
    console.log('🔄 Criando fluxograma de fallback para schema:', schema.title);
    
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
          textColor: "#ffffff",
          isBold: true
        }
      }
    ];

    const edges = [
      {
        id: "edge-1-2",
        source: "ellipse-1",
        target: "square-1",
        sourceHandle: schema.direction === 'horizontal' ? "right" : "bottom",
        targetHandle: schema.direction === 'horizontal' ? "left" : "top",
        type: "smoothstep",
        animated: false,
        style: { stroke: "#374151", strokeWidth: 2 },
        markerEnd: { type: "arrowclosed", width: 20, height: 20, color: "#374151" }
      },
      {
        id: "edge-2-3",
        source: "square-1",
        target: "ellipse-2",
        sourceHandle: schema.direction === 'horizontal' ? "right" : "bottom",
        targetHandle: schema.direction === 'horizontal' ? "left" : "top",
        type: "smoothstep",
        animated: false,
        style: { stroke: "#374151", strokeWidth: 2 },
        markerEnd: { type: "arrowclosed", width: 20, height: 20, color: "#374151" }
      }
    ];

    return { nodes, edges };
  }
}

export type { FlowSchema, FlowGenerationResult, DeepSeekResponse };