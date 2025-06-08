import React, { forwardRef } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import type { Node, Edge } from 'reactflow';
import CustomNode from './CustomNode';
import 'reactflow/dist/style.css';

interface ExportFlowViewerProps {
  nodes: Node[];
  edges: Edge[];
  backgroundColor?: string;
  includeWatermark?: boolean;
  width?: number;
  height?: number;
}

// Definir nodeTypes fora do componente para evitar recriação
const nodeTypes = {
  custom: CustomNode,
};

// CORREÇÃO PRINCIPAL: Normalizar edges para exportação
const normalizeEdgesForExport = (edges: Edge[]): Edge[] => {
  console.log('ExportFlowViewer: Original edges received:', edges);
  
  return edges.map(edge => {
    const originalStroke = edge.data?.originalStroke || edge.style?.stroke || '#374151';
    const originalStrokeWidth = edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2;
    const originalOpacity = edge.data?.originalOpacity || edge.style?.opacity || 1;
    const originalType = edge.data?.originalType || edge.type || 'smoothstep';

    const normalizedStyle = {
      stroke: originalStroke,
      strokeWidth: originalStrokeWidth,
      opacity: originalOpacity,
      strokeDasharray: edge.style?.strokeDasharray
    };

    // CORREÇÃO: Sempre criar markerEnd para exportação
    const normalizedMarkerEnd = {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: originalStroke,
    };

    // CORREÇÃO: markerStart apenas se existir no original
    let normalizedMarkerStart = undefined;
    if (edge.data?.originalMarkerStart || edge.markerStart) {
      normalizedMarkerStart = {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: originalStroke,
      };
    }

    const normalizedEdge = {
      ...edge,
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle || null,
      targetHandle: edge.targetHandle || null,
      type: originalType,
      animated: false, // Sem animação na exportação
      style: normalizedStyle,
      markerEnd: normalizedMarkerEnd,
      markerStart: normalizedMarkerStart,
      label: edge.label || '',
      labelStyle: edge.labelStyle || { fill: originalStroke },
      selected: false,
      data: {
        ...edge.data,
        _exportNormalized: true
      }
    };

    console.log('ExportFlowViewer: Normalized edge:', normalizedEdge);
    return normalizedEdge;
  });
};

// CORREÇÃO: Normalizar nós para exportação garantindo handles
const normalizeNodesForExport = (nodes: Node[]): Node[] => {
  console.log('ExportFlowViewer: Original nodes received:', nodes);
  
  return nodes.map(node => {
    const normalizedNode = {
      ...node,
      type: 'custom',
      data: {
        ...node.data,
        text: node.data.text || node.data.label,
        // CORREÇÃO: Manter modo interativo false para exportação MAS permitir handles
        _isInteractiveMode: false,
        _isClickable: false,
        _isExportMode: true // Nova flag para identificar modo de exportação
      },
      selected: false,
      dragging: false,
      // CORREÇÃO: Garantir que o nó seja conectável para renderizar handles
      connectable: true
    };
    
    console.log('ExportFlowViewer: Normalized node:', normalizedNode.id, normalizedNode.data.text);
    return normalizedNode;
  });
};

const ExportFlowViewerContent = forwardRef<HTMLDivElement, ExportFlowViewerProps>(
  ({ nodes, edges, backgroundColor = '#ffffff', includeWatermark = true, width, height }, ref) => {
    
    // CORREÇÃO: Usar estado local para garantir re-render
    const [isReady, setIsReady] = React.useState(false);
    
    // CORREÇÃO: Processar nós e edges antes de passar para useNodesState/useEdgesState
    const exportNodes = React.useMemo(() => normalizeNodesForExport(nodes), [nodes]);
    const exportEdges = React.useMemo(() => normalizeEdgesForExport(edges), [edges]);
    
    // CORREÇÃO: Verificar se há edges válidas e forçar renderização
    const validEdges = React.useMemo(() => {
      return exportEdges.filter(edge => {
        const sourceNodeExists = exportNodes.some(node => node.id === edge.source);
        const targetNodeExists = exportNodes.some(node => node.id === edge.target);
        
        if (!sourceNodeExists || !targetNodeExists) {
          console.warn(`Edge ${edge.id} references non-existent node(s): source=${edge.source}, target=${edge.target}`);
          return false;
        }
        
        console.log(`Edge ${edge.id} is valid: ${edge.source} -> ${edge.target}`);
        return true;
      });
    }, [exportNodes, exportEdges]);

    console.log('ExportFlowViewer - Total edges:', exportEdges.length, 'Valid edges:', validEdges.length);

    const [processedNodes, setNodes] = useNodesState(exportNodes);
    const [processedEdges, setEdges] = useEdgesState(validEdges);

    // CORREÇÃO: Forçar re-render quando edges mudam com delay
    React.useEffect(() => {
      console.log('ExportFlowViewer - Processed nodes:', processedNodes.length);
      console.log('ExportFlowViewer - Processed edges:', processedEdges.length);
      processedEdges.forEach(edge => {
        console.log(`Edge detail: ${edge.id} (${edge.source} -> ${edge.target}) Type: ${edge.type}`);
      });
      
      // CORREÇÃO: Aguardar um pouco para ReactFlow processar
      const timer = setTimeout(() => {
        setIsReady(true);
      }, 100);
      
      return () => clearTimeout(timer);
    }, [processedNodes.length, processedEdges.length]);

    // CORREÇÃO: Force re-update edges se necessário
    React.useEffect(() => {
      if (validEdges.length > 0 && processedEdges.length === 0) {
        console.log('Force updating edges...');
        setEdges(validEdges);
      }
    }, [validEdges, processedEdges.length, setEdges]);

        // CORREÇÃO: Force re-update nodes se necessário
    React.useEffect(() => {
      if (exportNodes.length > 0 && processedNodes.length === 0) {
        console.log('Force updating nodes...');
        setNodes(exportNodes);
      }
    }, [exportNodes, processedNodes.length, setNodes]);

    // CORREÇÃO: Sincronizar nodes quando dados mudam
    React.useEffect(() => {
      if (exportNodes.length !== processedNodes.length) {
        console.log('Syncing nodes due to length mismatch:', exportNodes.length, 'vs', processedNodes.length);
        setNodes(exportNodes);
      }
    }, [exportNodes, processedNodes.length, setNodes]);

    return (
      <div 
        ref={ref}
        style={{ 
          width: width || '100%', 
          height: height || '600px',
          backgroundColor,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* CORREÇÃO: Debug info temporário */}
        {!isReady && (
          <div style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            zIndex: 1000
          }}>
            Processando: {processedNodes.length} nós, {processedEdges.length} conexões
          </div>
        )}
        
        <ReactFlow
          nodes={processedNodes}
          edges={processedEdges}
          nodeTypes={nodeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          edgesUpdatable={false}
          zoomOnScroll={false}
          panOnScroll={false}
          zoomOnDoubleClick={false}
          panOnDrag={false}
          onlyRenderVisibleElements={false}
          // CORREÇÃO: Configurações específicas para garantir renderização de edges
          defaultEdgeOptions={{
            type: 'smoothstep',
            animated: false,
            style: { 
              stroke: '#374151', 
              strokeWidth: 2,
              opacity: 1
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: '#374151',
            }
          }}
          connectionMode={'loose' as any}
          snapToGrid={false}
          deleteKeyCode={null}
          selectionKeyCode={null}
          multiSelectionKeyCode={null}
          fitView
          fitViewOptions={{
            padding: 0.1,
            includeHiddenNodes: false,
            minZoom: 0.1,
            maxZoom: 4
          }}
          style={{ width: '100%', height: '100%' }}
          // CORREÇÃO: Forçar re-render
          key={`export-${processedNodes.length}-${processedEdges.length}-${isReady}`}
        >
          <Background 
            variant={BackgroundVariant.Dots} 
            gap={12} 
            size={1} 
            color={backgroundColor === '#ffffff' ? '#e5e7eb' : 'rgba(0,0,0,0.1)'}
          />
        </ReactFlow>

        {/* Marca d'água */}
        {includeWatermark && (
          <div style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            fontSize: '10px',
            color: backgroundColor === '#ffffff' ? '#9ca3af' : 'rgba(0,0,0,0.5)',
            backgroundColor: backgroundColor === '#ffffff' ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.9)',
            padding: '4px 8px',
            borderRadius: '4px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: '500',
            zIndex: 1000,
            pointerEvents: 'none'
          }}>
            Criado com Flow Creator
          </div>
        )}
      </div>
    );
  }
);

ExportFlowViewerContent.displayName = 'ExportFlowViewerContent';

// Wrapper com ReactFlowProvider
const ExportFlowViewer = forwardRef<HTMLDivElement, ExportFlowViewerProps>((props, ref) => {
  return (
    <ReactFlowProvider>
      <ExportFlowViewerContent {...props} ref={ref} />
    </ReactFlowProvider>
  );
});

ExportFlowViewer.displayName = 'ExportFlowViewer';

export default ExportFlowViewer;

// ADICIONAL: Verificar se ExportModal.tsx tem o botão correto
// O problema pode estar na linha do ExportModal que chama ExportFlowViewer
// Certifique-se de que o ExportModal está passando os dados corretos