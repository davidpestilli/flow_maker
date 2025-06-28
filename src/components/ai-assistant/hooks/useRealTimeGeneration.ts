// ai-assistant/hooks/useRealTimeGeneration.ts - DUAS CHAMADAS + BROWSER OTIMIZADO
import { useState, useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { OpenAIService } from '../services/openAIService';
import type { FlowSchema } from '../services/openAIService';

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

  // ✅ VOLTA PARA DUAS CHAMADAS (qualidade) + BROWSER OTIMIZADO (velocidade)
  const generateFlowchart = useCallback(async (prompt: string, direction: 'horizontal' | 'vertical' = 'horizontal') => {
    const startTime = performance.now();
    
    setState(prev => ({
      ...prev,
      isGenerating: true,
      currentStep: 'schema',
      progress: 0,
      error: null,
    }));

    try {
      // ✅ TEMPO 1: Gerar esquema com OpenAI (mantém qualidade)
      events.onProgress?.(25, '🧠 Analisando com OpenAI GPT-4...');
      console.log('🚀 Iniciando geração com OpenAI - Direção:', direction);
      
      const schemaStartTime = performance.now();
      const schema = await OpenAIService.generateFlowSchema(prompt, direction);
      const schemaTime = performance.now() - schemaStartTime;
      
      setState(prev => ({ ...prev, schema, progress: 25 }));
      console.log(`✅ Schema gerado em ${schemaTime.toFixed(0)}ms com ${schema.steps.length} etapas:`, schema);
      
      // ✅ TEMPO 2: Gerar fluxograma com OpenAI (mantém qualidade)
      events.onProgress?.(50, '⚡ Gerando estrutura completa do fluxograma...');
      setState(prev => ({ ...prev, currentStep: 'flowchart' }));
      
      const flowchartStartTime = performance.now();
      const flowchart = await OpenAIService.generateFlowchart(schema);
      const flowchartTime = performance.now() - flowchartStartTime;
      
      setState(prev => ({ ...prev, progress: 75 }));
      console.log(`✅ Fluxograma gerado em ${flowchartTime.toFixed(0)}ms com ${flowchart.nodes.length} nós:`, flowchart);

      // ✅ TEMPO 3: Renderização OTIMIZADA (velocidade do browser)
      events.onProgress?.(85, '🎨 Aplicando ao canvas...');
      setState(prev => ({ ...prev, currentStep: 'rendering' }));

      // ✅ OTIMIZAÇÃO: Aplicação em lote com minimal delay para feedback visual
      await new Promise(resolve => {
        // Aplicar todos os nós de uma vez após pequeno delay visual
        setTimeout(() => {
          console.log(`📊 Aplicando ${flowchart.nodes.length} nós...`);
          flowchart.nodes.forEach(node => events.onNodeAdded?.(node));
          
          events.onProgress?.(90, `Adicionando ${flowchart.nodes.length} nós...`);
          
          // Aplicar todas as edges após pequeno delay
          setTimeout(() => {
            console.log(`🔗 Aplicando ${flowchart.edges.length} conexões...`);
            flowchart.edges.forEach(edge => events.onEdgeAdded?.(edge));
            
            events.onProgress?.(95, `Conectando ${flowchart.edges.length} edges...`);
            resolve(void 0);
          }, 50); // Apenas 50ms entre nós e edges
          
        }, 100); // Apenas 100ms inicial para feedback visual
      });

      // ✅ Finalização
      const totalTime = performance.now() - startTime;
      setState(prev => ({ 
        ...prev, 
        currentStep: 'complete', 
        progress: 100,
        isGenerating: false 
      }));

      console.log(`🎉 PROCESSO COMPLETO em ${totalTime.toFixed(0)}ms (${(totalTime/1000).toFixed(1)}s)`);
      console.log(`📈 Estatísticas: ${flowchart.nodes.length} nós, ${flowchart.edges.length} conexões`);
      events.onProgress?.(100, `✅ Criado: ${flowchart.nodes.length} nós em ${(totalTime/1000).toFixed(1)}s!`);
      events.onComplete?.(flowchart.nodes, flowchart.edges);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido na geração';
      const totalTime = performance.now() - startTime;
      
      console.error(`❌ Erro após ${totalTime.toFixed(0)}ms:`, error);
      
      setState(prev => ({
        ...prev,
        error: errorMessage,
        isGenerating: false,
      }));
      
      events.onError?.(errorMessage);
    }
  }, [events]);

  const cancelGeneration = useCallback(() => {
    console.log('🛑 Cancelando geração...');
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