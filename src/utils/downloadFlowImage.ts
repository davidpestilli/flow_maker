// src/utils/downloadFlowImage.ts
import { toPng } from 'html-to-image';
import React from 'react';
import { createRoot } from 'react-dom/client';
import ReactFlow, { Background, BackgroundVariant } from 'reactflow';
import type { PublishedFlow } from '../hooks/useAppState';
import CustomNode from '../components/CustomNode';
import ContainerNode from '../components/ContainerNode';
import { normalizeEdgesForViewing } from './edgeNormalization';
import { useInteractiveNodes, createNodeTypes } from './nodeUtils';
import { edgeTypes, defaultEdgeOptions } from '../config/reactFlowConfig';

export interface DownloadFlowImageOptions {
  flow: PublishedFlow;
  width?: number;
  height?: number;
  quality?: number;
  backgroundColor?: string;
}

/**
 * Captura um PNG do fluxograma exatamente como aparece no Modo Interativo
 * Tenta primeiro capturar do modal atual, senão usa método de renderização
 * @param options Opções para captura da imagem
 */
export const downloadFlowImage = async (options: DownloadFlowImageOptions): Promise<void> => {
  const { flow } = options;

  try {
    // Primeiro, tentar capturar do modal atual se estiver aberto
    await downloadCurrentFlowImage(flow);
  } catch (error) {
    // Se falhou, tentar renderização manual (fallback)
    try {
      await downloadFlowImageManual(options);
    } catch (fallbackError) {
      throw new Error(`Não foi possível gerar PNG do fluxograma: ${fallbackError instanceof Error ? fallbackError.message : 'Erro desconhecido'}`);
    }
  }
};

/**
 * Método manual de renderização para fallback
 */
const downloadFlowImageManual = async (options: DownloadFlowImageOptions): Promise<void> => {
  const { flow, width = 1920, height = 1080, quality = 1, backgroundColor = '#ffffff' } = options;

  // Primeiro abrir o modal e aguardar
  const openModalButton = document.querySelector('[title*="Visualizar"], [title*="visualizar"]') as HTMLButtonElement;
  if (openModalButton) {
    openModalButton.click();
    await new Promise(resolve => setTimeout(resolve, 1000)); // Aguardar modal abrir
    
    // Tentar capturar novamente
    await downloadCurrentFlowImage(flow);
  } else {
    throw new Error('Para baixar o PNG, primeiro abra o fluxograma no Modo Interativo (botão Visualizar)');
  }
};

/**
 * Captura o fluxograma completo manipulando o viewport atual e usando múltiplas capturas
 * @param flow Dados do fluxo
 * @param containerSelector Seletor específico do container (para subfluxos)
 */
export const downloadCurrentFlowImage = async (flow: PublishedFlow, containerSelector?: string): Promise<void> => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Para subfluxos, procurar dentro do modal específico
    let reactFlowElement: HTMLElement | null;
    
    if (containerSelector) {
      const container = document.querySelector(containerSelector);
      reactFlowElement = container?.querySelector('.react-flow') as HTMLElement;
    } else {
      // Pegar todos os elementos react-flow e usar o que estiver visível no topo
      const allReactFlows = document.querySelectorAll('.react-flow') as NodeListOf<HTMLElement>;
      reactFlowElement = null;
      
      // Procurar o react-flow com maior z-index (mais no topo)
      let highestZIndex = -1;
      allReactFlows.forEach(element => {
        // Verificar múltiplos níveis de parents para z-index
        let totalZIndex = 0;
        let currentElement: HTMLElement | null = element;
        
        while (currentElement) {
          const style = getComputedStyle(currentElement);
          const zIndex = parseInt(style.zIndex) || 0;
          
          if (zIndex > 0) {
            totalZIndex += zIndex;
          }
          
          // Verificar se este elemento tem z-index inline
          if (currentElement.style.zIndex) {
            totalZIndex += parseInt(currentElement.style.zIndex) || 0;
          }
          
          currentElement = currentElement.parentElement;
          
          // Parar se chegou no body ou se encontrou modal
          if (!currentElement || currentElement.tagName === 'BODY' || 
              currentElement.id?.includes('modal')) {
            break;
          }
        }
        
        // Verificar visibilidade
        const elementStyle = getComputedStyle(element);
        const isVisible = elementStyle.display !== 'none' && 
                         elementStyle.visibility !== 'hidden' &&
                         elementStyle.opacity !== '0';
        
        if (totalZIndex > highestZIndex && isVisible) {
          highestZIndex = totalZIndex;
          reactFlowElement = element;
        }
      });
    }
    if (!reactFlowElement) {
      throw new Error('Elemento ReactFlow não encontrado');
    }

    const viewport = reactFlowElement.querySelector('.react-flow__viewport') as HTMLElement;
    if (!viewport) {
      throw new Error('Viewport do ReactFlow não encontrado');
    }

    // Salvar estado original
    const originalTransform = viewport.style.transform;
    const containerWidth = reactFlowElement.offsetWidth;
    const containerHeight = reactFlowElement.offsetHeight;

    // Calcular bounds baseado nos dados do flow
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    flow.nodes.forEach(node => {
      const x = node.position.x;
      const y = node.position.y;
      const width = node.width || 156;
      const height = node.height || 156;
      
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + width);
      maxY = Math.max(maxY, y + height);
    });

    // Também verificar posições dos nós DOM para comparação
    const domNodes = document.querySelectorAll('.react-flow__node');
    let domMinX = Infinity, domMinY = Infinity, domMaxX = -Infinity, domMaxY = -Infinity;
    
    domNodes.forEach(node => {
      const rect = (node as HTMLElement).getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      
      // Converter para coordenadas do flow (considerando transformação atual)
      const transform = viewport.style.transform;
      const match = transform.match(/translate\(([^,]+)px,\s*([^)]+)px\).*scale\(([^)]+)\)/);
      
      if (match) {
        const translateX = parseFloat(match[1]);
        const translateY = parseFloat(match[2]);
        const scale = parseFloat(match[3]);
        
        const flowX = (rect.left - viewportRect.left - translateX) / scale;
        const flowY = (rect.top - viewportRect.top - translateY) / scale;
        
        domMinX = Math.min(domMinX, flowX);
        domMinY = Math.min(domMinY, flowY);
        domMaxX = Math.max(domMaxX, flowX + rect.width / scale);
        domMaxY = Math.max(domMaxY, flowY + rect.height / scale);
      }
    });

    // Usar o maior dos dois cálculos para garantir cobertura completa
    const finalMinX = Math.min(minX, domMinX);
    const finalMinY = Math.min(minY, domMinY);
    const finalMaxX = Math.max(maxX, domMaxX);
    const finalMaxY = Math.max(maxY, domMaxY);

    // Adicionar margem de segurança maior
    const padding = 150;
    const flowWidth = finalMaxX - finalMinX + padding * 2;
    const flowHeight = finalMaxY - finalMinY + padding * 2;
    const flowX = finalMinX - padding;
    const flowY = finalMinY - padding;

    // Criar canvas para composição final
    const canvas = document.createElement('canvas');
    canvas.width = flowWidth;
    canvas.height = flowHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, flowWidth, flowHeight);

    try {
      // Calcular quantos "tiles" precisamos capturar com sobreposição
      const tilesX = Math.ceil(flowWidth / containerWidth);
      const tilesY = Math.ceil(flowHeight / containerHeight);

      for (let tileY = 0; tileY < tilesY; tileY++) {
        for (let tileX = 0; tileX < tilesX; tileX++) {
          // Calcular posição do tile atual com ajuste para último tile
          let tileStartX = flowX + (tileX * containerWidth);
          let tileStartY = flowY + (tileY * containerHeight);
          
          // Ajustar posição dos últimos tiles para garantir cobertura completa
          if (tileX === tilesX - 1) {
            tileStartX = flowX + flowWidth - containerWidth;
          }
          
          if (tileY === tilesY - 1) {
            tileStartY = flowY + flowHeight - containerHeight;
          }
          
          // Aplicar transformação para mostrar este tile
          viewport.style.transform = `translate(${-tileStartX}px, ${-tileStartY}px) scale(1)`;
          
          // Aguardar renderização
          await new Promise(resolve => setTimeout(resolve, 300));
          
          // Capturar este tile
          const tileDataUrl = await toPng(reactFlowElement, {
            quality: 1.0,
            backgroundColor: 'transparent',
            pixelRatio: 1,
            cacheBust: true
          });
          
          if (tileDataUrl && tileDataUrl.length > 1000) {
            // Criar imagem temporária para desenhar no canvas
            const img = new Image();
            await new Promise((resolve, reject) => {
              img.onload = () => {
                // Calcular posições no canvas final
                let canvasX = tileX * containerWidth;
                let canvasY = tileY * containerHeight;
                
                // Ajustar posições dos últimos tiles para evitar sobreposição
                if (tileX === tilesX - 1) {
                  canvasX = flowWidth - containerWidth;
                }
                
                if (tileY === tilesY - 1) {
                  canvasY = flowHeight - containerHeight;
                }
                
                // Desenhar tile no canvas
                ctx.drawImage(img, canvasX, canvasY);
                resolve(true);
              };
              img.onerror = reject;
              img.src = tileDataUrl;
            });
          }
        }
      }
      
      // Converter canvas final para PNG
      const finalDataUrl = canvas.toDataURL('image/png', 1.0);
      
      if (!finalDataUrl || finalDataUrl.length < 1000) {
        throw new Error('Imagem final está vazia');
      }

      // Download
      const link = document.createElement('a');
      const fileName = `${flow.title.replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '_').toLowerCase()}_completo_tiles.png`;
      link.download = fileName;
      link.href = finalDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } finally {
      // Restaurar transformação original
      viewport.style.transform = originalTransform;
    }

  } catch (error) {
    throw error;
  }
};

// Funções auxiliares removidas - usando abordagem simplificada com Fit View nativo