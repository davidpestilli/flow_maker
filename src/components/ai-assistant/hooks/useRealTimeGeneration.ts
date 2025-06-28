// ai-assistant/hooks/useRealTimeGeneration.ts
import { useState, useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { DeepSeekService } from '../services/deepSeekService';
import type { FlowSchema } from '../services/deepSeekService';

interface GenerationState {
  isGenerating: boolean;
  currentStep: 'schema' | 'flowchart' | 'rendering' | 'complete';
  progress: number;
  schema: FlowSchema | null;
  error: string | null;
}

interface GenerationEvents {
  onNodeAdded?: (node: Node) => void;
  onEdgeAdded?: (edge: Edge) => void;
  onProgress?: (progress: number, step: string) => void;
  onComplete?: (nodes: Node[], edges: Edge[]) => void;
  onError?: (error: string) => void;
}

export const useRealTimeGeneration = (events: GenerationEvents = {}) => {
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    currentStep: 'schema',
    progress: 0,
    schema: null,
    error: null,
  });

  // ✅ CORREÇÃO: Adicionar parâmetro direction ao generateFlowchart
  const generateFlowchart = useCallback(async (prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal') => {
    setState(prev => ({
      ...prev,
      isGenerating: true,
      currentStep: 'schema',
      progress: 0,
      error: null,
    }));

    try {
      // TEMPO 1: Gerar esquema - ✅ PASSAR DIRECTION AQUI
      events.onProgress?.(25, 'Analisando prompt e criando esquema...');
      const schema = await DeepSeekService.generateFlowSchema(prompt, direction);
      
      setState(prev => ({ ...prev, schema, progress: 25 }));
      
      // TEMPO 2: Gerar fluxograma
      events.onProgress?.(50, 'Gerando fluxograma estruturado...');
      setState(prev => ({ ...prev, currentStep: 'flowchart' }));
      
      const flowchart = await DeepSeekService.generateFlowchart(schema);
      setState(prev => ({ ...prev, progress: 75 }));

      // TEMPO 3: Renderização em tempo real
      events.onProgress?.(85, 'Renderizando nós e conexões...');
      setState(prev => ({ ...prev, currentStep: 'rendering' }));

      // Adicionar nós progressivamente (simulação de tempo real)
      for (let i = 0; i < flowchart.nodes.length; i++) {
        const node = flowchart.nodes[i];
        events.onNodeAdded?.(node);
        
        // Pequeno delay para efeito visual
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Adicionar edges progressivamente
      for (let i = 0; i < flowchart.edges.length; i++) {
        const edge = flowchart.edges[i];
        events.onEdgeAdded?.(edge);
        
        // Pequeno delay para efeito visual
        await new Promise(resolve => setTimeout(resolve, 150));
      }

      setState(prev => ({ 
        ...prev, 
        currentStep: 'complete', 
        progress: 100,
        isGenerating: false 
      }));

      events.onComplete?.(flowchart.nodes, flowchart.edges);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setState(prev => ({
        ...prev,
        error: errorMessage,
        isGenerating: false,
      }));
      events.onError?.(errorMessage);
    }
  }, [events]);

  const cancelGeneration = useCallback(() => {
    setState(prev => ({
      ...prev,
      isGenerating: false,
      currentStep: 'schema',
      progress: 0,
    }));
  }, []);

  return {
    ...state,
    generateFlowchart,
    cancelGeneration,
  };
};