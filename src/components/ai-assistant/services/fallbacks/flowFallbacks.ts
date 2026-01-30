import type { FlowSchema, FlowGenerationResult } from '../types/flowTypes';

export class FlowFallbacks {
  static createFallbackSchema(prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal'): FlowSchema {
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

  static createFallbackFlowchart(schema: FlowSchema): FlowGenerationResult {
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
        type: "draggableStep",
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
        type: "draggableStep",
        animated: false,
        style: { stroke: "#374151", strokeWidth: 2 },
        markerEnd: { type: "arrowclosed", width: 20, height: 20, color: "#374151" }
      }
    ];

    return { nodes, edges };
  }
}