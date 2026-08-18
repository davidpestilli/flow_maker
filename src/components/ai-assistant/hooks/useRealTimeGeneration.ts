// ai-assistant/hooks/useRealTimeGeneration.ts - VERSÃO COM CORREÇÃO DE BIFURCAÇÕES HORIZONTAIS E VERTICAIS
import { useState, useCallback } from 'react';
import type { Node, Edge } from 'reactflow';
import { DeepSeekService } from '../services/deepSeekService';
import { VerticalBifurcationValidator } from '../utils/verticalBifurcationValidator';
import { HorizontalBifurcationValidator } from '../utils/horizontalBifurcationValidator';
import type { FlowSchema } from '../services/deepSeekService';

interface GenerationState {
  isGenerating: boolean;
  currentStep: 'schema' | 'flowchart' | 'validating' | 'rendering' | 'complete';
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
      events.onProgress?.(25, '🧠 Analisando com DeepSeek...');
      console.log('🚀 Iniciando geração com DeepSeek - Direção:', direction);
      
      const schemaStartTime = performance.now();
      const schema = await DeepSeekService.generateFlowSchema(prompt, direction);
      const schemaTime = performance.now() - schemaStartTime;
      
      setState(prev => ({ ...prev, schema, progress: 25 }));
      console.log(`✅ Schema gerado em ${schemaTime.toFixed(0)}ms com ${schema.steps.length} etapas:`, schema);
      
      // ✅ TEMPO 2: Gerar fluxograma com OpenAI (mantém qualidade)
      events.onProgress?.(50, '⚡ Gerando estrutura completa do fluxograma...');
      setState(prev => ({ ...prev, currentStep: 'flowchart' }));
      
      const flowchartStartTime = performance.now();
      const rawFlowchart = await DeepSeekService.generateFlowchart(schema);
      const flowchartTime = performance.now() - flowchartStartTime;
      
      setState(prev => ({ ...prev, progress: 65 }));
      console.log(`✅ Fluxograma bruto gerado em ${flowchartTime.toFixed(0)}ms com ${rawFlowchart.nodes.length} nós:`, rawFlowchart);

      // ✅ NOVO: TEMPO 3: Validação e correção de bifurcações (ambas as direções)
      events.onProgress?.(75, `🔧 Corrigindo bifurcações ${direction}s...`);
      setState(prev => ({ ...prev, currentStep: 'validating' }));
      
      console.log(`\n🔧 INICIANDO CORREÇÃO DE BIFURCAÇÕES ${direction.toUpperCase()}S`);
      console.log(`📊 Direção: ${direction}, Schema steps: ${schema.steps.length}`);
      
      const validationStartTime = performance.now();
      let correctedFlowchart;
      let fix;
      
      if (direction === 'vertical') {
        console.log(`🔧 Aplicando correção VERTICAL...`);
        const result = VerticalBifurcationValidator.fixVerticalBifurcations(rawFlowchart, schema);
        correctedFlowchart = result.correctedFlowchart;
        fix = result.fix;
      } else {
        console.log(`🔧 Aplicando correção HORIZONTAL...`);
        const result = HorizontalBifurcationValidator.fixHorizontalBifurcations(rawFlowchart, schema);
        correctedFlowchart = result.correctedFlowchart;
        fix = result.fix;
      }
      
      const validationTime = performance.now() - validationStartTime;
      
      // Exibir logs detalhados da correção
      console.log(`\n📋 RELATÓRIO DE CORREÇÃO ${direction.toUpperCase()}:`);
      fix.logs.forEach(log => console.log(log));
      
      if (fix.warnings.length > 0) {
        console.warn(`⚠️ WARNINGS DA CORREÇÃO ${direction.toUpperCase()}:`, fix.warnings);
      }
      
      console.log(`✅ Correção ${direction} concluída em ${validationTime.toFixed(0)}ms`);
      console.log(`📈 Atualizações: ${fix.nodePositionUpdates.length} posições, ${fix.edgeStyleUpdates.length} estilos`);
      
      // Gerar relatório detalhado
      const report = direction === 'vertical' 
        ? VerticalBifurcationValidator.generateCorrectionReport(fix)
        : HorizontalBifurcationValidator.generateCorrectionReport(fix);
      console.log(`\n${report}`);
      
      setState(prev => ({ ...prev, progress: 85 }));

      // ✅ TEMPO 4: Renderização OTIMIZADA (velocidade do browser)
      events.onProgress?.(85, '🎨 Aplicando ao canvas...');
      setState(prev => ({ ...prev, currentStep: 'rendering' }));

      // ✅ OTIMIZAÇÃO: Aplicação em lote com minimal delay para feedback visual
      await new Promise(resolve => {
        // Aplicar todos os nós de uma vez após pequeno delay visual
        setTimeout(() => {
          console.log(`📊 Aplicando ${correctedFlowchart.nodes.length} nós corrigidos...`);
          correctedFlowchart.nodes.forEach(node => events.onNodeAdded?.(node));
          
          events.onProgress?.(90, `Adicionando ${correctedFlowchart.nodes.length} nós...`);
          
          // Aplicar todas as edges após pequeno delay
          setTimeout(() => {
            console.log(`🔗 Aplicando ${correctedFlowchart.edges.length} conexões corrigidas...`);
            correctedFlowchart.edges.forEach(edge => events.onEdgeAdded?.(edge));
            
            events.onProgress?.(95, `Conectando ${correctedFlowchart.edges.length} edges...`);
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
      console.log(`📈 Estatísticas finais: ${correctedFlowchart.nodes.length} nós, ${correctedFlowchart.edges.length} conexões`);
      
      // Estatísticas detalhadas do processo
      console.log(`\n📊 BREAKDOWN DE TEMPO:`);
      console.log(`  🧠 Schema DeepSeek: ${schemaTime.toFixed(0)}ms (${((schemaTime/totalTime)*100).toFixed(1)}%)`);
      console.log(`  ⚡ Fluxograma DeepSeek: ${flowchartTime.toFixed(0)}ms (${((flowchartTime/totalTime)*100).toFixed(1)}%)`);
      console.log(`  🔧 Correção bifurcações ${direction}: ${validationTime.toFixed(0)}ms (${((validationTime/totalTime)*100).toFixed(1)}%)`);
      
      if (fix.nodePositionUpdates.length > 0) {
        events.onProgress?.(100, `✅ Criado: ${correctedFlowchart.nodes.length} nós com ${fix.nodePositionUpdates.length} correções ${direction}s!`);
      } else {
        events.onProgress?.(100, `✅ Criado: ${correctedFlowchart.nodes.length} nós em ${(totalTime/1000).toFixed(1)}s!`);
      }
      
      events.onComplete?.(correctedFlowchart.nodes, correctedFlowchart.edges);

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