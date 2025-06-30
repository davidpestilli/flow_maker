// ai-assistant/prompts/flowPrompts.ts - VERSÃO CORRIGIDA PARA BIFURCAÇÕES SIMÉTRICAS E CONECTIVIDADE
import type { FlowSchema } from '../types/flowTypes';

export class FlowPrompts {
  static generateSchemaPrompt(direction: 'horizontal' | 'vertical'): string {
    return `Você é um especialista em análise de processos e fluxogramas jurídicos brasileiros. Sua tarefa é analisar um prompt e criar um esquema estruturado de fluxograma.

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

🚨 REGRAS CRÍTICAS DE CONECTIVIDADE:
1. TODOS os nós devem estar conectados ao fluxo principal
2. TODO step (exceto 'end') DEVE ter nextStep OU branches definidas
3. Para decisões (type: "decision"), SEMPRE forneça exatamente 2 branches
4. TODOS os nextStep referenciados DEVEM existir na lista de steps
5. NUNCA deixe nós isolados sem conexões
6. O primeiro step DEVE ser type: "start"
7. DEVE haver pelo menos um step com type: "end"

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

🔍 VALIDAÇÃO OBRIGATÓRIA ANTES DE RESPONDER:
1. Verificar se TODOS os nextStep existem na lista de steps
2. Verificar se TODAS as branches apontam para steps existentes  
3. Verificar se existe pelo menos um "start" e um "end"
4. Verificar se não há steps órfãos (não referenciados)
5. Verificar se decisões têm exatamente 2 branches

Crie um fluxograma detalhado e profissional baseado no contexto jurídico brasileiro. 

**CRITÍCO**: 
1. Todas as conexões que saem de decisões devem ter "animated": true E "label" com a resposta (ex: "Sim", "Não", "Aprovado", "Rejeitado"). Use cores: verde para positivo, vermelho para negativo.
2. GARANTIR CONECTIVIDADE TOTAL: Todo step deve ser alcançável a partir do início e ter pelo menos uma saída (exceto ends).
3. Para decisões, SEMPRE forneça exatamente 2 branches válidas.
4. Verificar que todos os nextStep referenciados existem na lista de steps.
5. NUNCA criar steps que não sejam referenciados por nenhum nextStep ou branch (exceto o step inicial).`;
  }

  static generateFlowchartPrompt(schema: FlowSchema): string {
    const isHorizontal = schema.direction === 'horizontal';
    const handles = isHorizontal 
      ? 'sourceHandle="right", targetHandle="left"' 
      : 'sourceHandle="bottom", targetHandle="top"';
    const spacing = isHorizontal ? '400px horizontal' : '250px vertical';

    return `Você é um especialista em geração de fluxogramas ReactFlow. Transforme o esquema recebido em nós e conexões válidas.

IMPORTANTE: Responda EXCLUSIVAMENTE com um JSON válido. Não inclua texto explicativo. Comece com { e termine com }.

REGRAS DE POSICIONAMENTO PARA ${schema.direction.toUpperCase()}:
- ${handles}
- Espaçamento: ${spacing}
- Posição inicial: x=200, y=200

🚨 REGRAS CRÍTICAS DE CONECTIVIDADE:
1. TODOS os nós gerados DEVEM estar conectados por edges
2. NUNCA criar nós sem edges de entrada ou saída (exceto início e fim)
3. Para cada step do schema, criar exatamente um nó correspondente
4. Para cada nextStep e branch, criar exatamente uma edge correspondente
5. Verificar que source e target de cada edge existem nos nós
6. Nós triangulares (decisões) DEVEM ter pelo menos 2 edges de saída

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

🚨 REGRAS CRÍTICAS PARA BIFURCAÇÕES SIMÉTRICAS:
- TODAS as edges que saem de decisões DEVEM usar "type": "smoothstep"
- TODAS as edges que saem de decisões DEVEM ter "animated": true
- TODAS as edges que saem de decisões DEVEM ter configurações idênticas, exceto:
  * "label" (Sim/Não, Aprovado/Rejeitado, etc.)
  * "style.stroke" (verde para positivo, vermelho para negativo)
  * "target" (destino da conexão)
- NUNCA use "type": "straight" ou outros tipos em bifurcações
- MANTENHA SIMETRIA TOTAL nas configurações das edges de bifurcação

ALGORITMO DE GERAÇÃO OBRIGATÓRIO:
1. Para cada step do schema, criar um nó com ID baseado na shape (ex: "ellipse-1", "square-1", "triangle-1")
2. Para cada nextStep, criar uma edge normal
3. Para cada branch de decisão, criar uma edge animada com label
4. Validar que todas as edges referenciam nós existentes
5. Posicionar nós sequencialmente baseado na direção

CONFIGURAÇÃO OBRIGATÓRIA PARA BIFURCAÇÕES:

EDGE POSITIVA (Sim/Aprovado):
{
  "id": "edge-decision-yes",
  "source": "triangle-X",
  "target": "target-node",
  "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
  "targetHandle": "${isHorizontal ? 'left' : 'top'}",
  "type": "smoothstep",
  "animated": true,
  "label": "Sim",
  "style": {"stroke": "#059669", "strokeWidth": 2},
  "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#059669"}
}

EDGE NEGATIVA (Não/Rejeitado) - CONFIGURAÇÃO IDÊNTICA:
{
  "id": "edge-decision-no",
  "source": "triangle-X",
  "target": "other-target-node",
  "sourceHandle": "${isHorizontal ? 'right' : 'bottom'}",
  "targetHandle": "${isHorizontal ? 'left' : 'top'}",
  "type": "smoothstep",
  "animated": true,
  "label": "Não",
  "style": {"stroke": "#dc2626", "strokeWidth": 2},
  "markerEnd": {"type": "arrowclosed", "width": 20, "height": 20, "color": "#dc2626"}
}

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
    // ✅ EDGES NORMAIS (NÃO-BIFURCAÇÃO)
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
    // ✅ BIFURCAÇÕES - SEMPRE SIMÉTRICAS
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

🔍 VALIDAÇÃO OBRIGATÓRIA ANTES DE RESPONDER:
1. Verificar se todos os nós do schema foram criados
2. Verificar se todas as edges referenciam nós existentes
3. Verificar se nós triangulares têm pelo menos 2 edges de saída
4. Verificar se não há nós órfãos sem conexões
5. Verificar simetria das configurações em bifurcações

🎯 PONTOS CRÍTICOS PARA CONECTIVIDADE TOTAL:
1. SEMPRE use "type": "smoothstep" em TODAS as edges de bifurcação
2. SEMPRE use "animated": true em TODAS as edges de bifurcação  
3. SEMPRE use os mesmos sourceHandle/targetHandle em ambas as edges da bifurcação
4. SEMPRE use as mesmas configurações de markerEnd (apenas cor diferente)
5. SEMPRE use strokeWidth: 2 em ambas as edges
6. APENAS mude: target, label, stroke color entre as edges da bifurcação
7. NUNCA deixe nós sem conexões (a não ser que sejam início ou fim absolutos)

Gere TODOS os nós e conexões baseados no esquema fornecido. Use IDs sequenciais (ellipse-1, square-1, triangle-1, etc). 

OBRIGATÓRIO PARA CONECTIVIDADE TOTAL:
- Cada step do schema deve gerar exatamente um nó
- Cada nextStep deve gerar exatamente uma edge
- Cada branch deve gerar exatamente uma edge animada
- Todos os source/target devem existir nos nós criados
- Nenhum nó pode ficar isolado (exceto se for único fim absoluto)

IMPORTANTE: Crie fluxogramas COMPLEXOS e DETALHADOS que reflitam a riqueza do esquema. Use TODOS os steps do schema para gerar um fluxograma completo e profissional com bifurcações perfeitamente simétricas usando smoothstep e conectividade total garantida.`;
  }
}