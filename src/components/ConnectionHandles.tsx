import React from 'react';
import { Handle, Position } from 'reactflow';
import { STANDARD_NODE_SIZE, getContainerConnectionOffsetY } from '../utils/nodeDimensions';

interface ConnectionHandlesProps {
  selected?: boolean;
  isInteractiveMode?: boolean;
  isExportMode?: boolean;
  /** Largura/altura reais do nó — necessários para quadro lógico centrado (containers). */
  nodeWidth?: number;
  nodeHeight?: number;
  useCenteredConnectionFrame?: boolean;
}

/** Handles top/right/bottom/left; containers usam wrapper 156×156 centrado. */
const ConnectionHandles: React.FC<ConnectionHandlesProps> = ({
  selected = false,
  isInteractiveMode = false,
  isExportMode = false,
  nodeWidth,
  nodeHeight,
  useCenteredConnectionFrame = false,
}) => {
  const isConnectable = !isInteractiveMode && !isExportMode;

  const getHandleStyle = (visible: boolean) => ({
    background: '#3b82f6',
    border: '2px solid white',
    width: '12px',
    height: '12px',
    zIndex: 1001,
    opacity: isExportMode ? 0 : (isInteractiveMode ? 0 : (visible && selected ? 1 : 0.35)),
    pointerEvents: (isInteractiveMode || isExportMode) ? 'none' as const : 'auto' as const,
    transition: 'all 0.2s ease',
  });

  const handleClassName = isInteractiveMode ? '' : (selected ? 'hover:!bg-blue-600' : '');

  const handles = (
    <>
      <Handle type="source" position={Position.Top} id="top" className={handleClassName} style={getHandleStyle(true)} isConnectable={isConnectable} />
      <Handle type="target" position={Position.Top} id="top" style={{ ...getHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

      <Handle type="source" position={Position.Right} id="right" className={handleClassName} style={getHandleStyle(true)} isConnectable={isConnectable} />
      <Handle type="target" position={Position.Right} id="right" style={{ ...getHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

      <Handle type="source" position={Position.Bottom} id="bottom" className={handleClassName} style={getHandleStyle(true)} isConnectable={isConnectable} />
      <Handle type="target" position={Position.Bottom} id="bottom" style={{ ...getHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

      <Handle type="source" position={Position.Left} id="left" className={handleClassName} style={getHandleStyle(true)} isConnectable={isConnectable} />
      <Handle type="target" position={Position.Left} id="left" style={{ ...getHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />
    </>
  );

  // React Flow aplica top:50%/right:0 nos handles laterais e ignora top/left inline.
  // Wrapper 156×156 alinha o DOM ao quadro lógico usado no roteamento SmartEdge.
  if (useCenteredConnectionFrame && nodeWidth && nodeHeight) {
    const frameW = Math.min(STANDARD_NODE_SIZE, nodeWidth);
    const frameH = Math.min(STANDARD_NODE_SIZE, nodeHeight);
    const offsetX = (nodeWidth - frameW) / 2;
    const offsetY = getContainerConnectionOffsetY(nodeHeight, frameH);

    return (
      <div
        style={{
          position: 'absolute',
          left: offsetX,
          top: offsetY,
          width: frameW,
          height: frameH,
          pointerEvents: 'none',
        }}
      >
        {handles}
      </div>
    );
  }

  return handles;
};

export default ConnectionHandles;
