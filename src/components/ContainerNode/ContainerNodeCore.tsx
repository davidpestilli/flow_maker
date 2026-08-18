// PainelResumo/ContainerNodeCore.tsx - Componente core que coordena renderização
import React from 'react';
import type { NodeProps } from 'reactflow';
import type { ContainerData } from '../../types/containers';
import { Z_INDEX_CONFIG } from '../../types/containers';
import ConnectionHandles from '../ConnectionHandles';

interface ContainerNodeCoreProps extends NodeProps {
  data: {
    label: string;
    containerData: ContainerData;
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: number;
    fontWeight?: string;
    zIndex?: number;
    _isInteractiveMode?: boolean;
    _isExportMode?: boolean;
  };
  editLogic: any; // Resultado do hook useContainerEditLogic
  renderer: any; // ContainerRenderer
}

export const ContainerNodeCore: React.FC<ContainerNodeCoreProps> = ({ 
  id, 
  data, 
  selected,
  editLogic,
  renderer
}) => {
  const { containerData } = data;
  const isInteractiveMode = data._isInteractiveMode || false;
  const isExportMode = data._isExportMode || false;
  const readOnly = isInteractiveMode || isExportMode;

  const width = containerData.minWidth;
  const height = containerData.minHeight;
  const renderContainerContent = () => {
    const baseStyle = {
      width: '100%',
      height: '100%',
      backgroundColor: containerData.backgroundColor || '#ffffff',
      border: `${containerData.borderWidth || 2}px ${containerData.borderStyle || 'solid'} ${containerData.borderColor || '#64748b'}`,
      borderRadius: '4px',
      position: 'relative' as const,
      zIndex: data.zIndex || Z_INDEX_CONFIG.CONTAINERS,
    };

    switch (containerData.type) {
      case 'containerSimple':
        return renderer.renderSimpleContainer(baseStyle, containerData, editLogic, readOnly);
      case 'poolHorizontal3':
      case 'poolHorizontalAlt':
        return renderer.renderHorizontalPool(baseStyle, containerData, editLogic, readOnly);
      case 'poolVertical3':
      case 'poolVerticalAlt':
        return renderer.renderVerticalPool(baseStyle, containerData, editLogic, readOnly);
      case 'listContainer':
        return renderer.renderListContainer(baseStyle, containerData, editLogic, readOnly);
      default:
        return renderer.renderSimpleContainer(baseStyle, containerData, editLogic, readOnly);
    }
  };

  return (
    <div 
      style={{ 
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
      }}
    >
      {renderContainerContent()}

      <ConnectionHandles
        selected={selected}
        isInteractiveMode={isInteractiveMode}
        isExportMode={isExportMode}
        nodeWidth={width}
        nodeHeight={height}
        useCenteredConnectionFrame
      />
      
      {/* Indicador de seleção */}
      {selected && (
        <div style={{
          position: 'absolute',
          top: '-2px',
          left: '-2px',
          right: '-2px',
          bottom: '-2px',
          border: '2px solid #3b82f6',
          borderRadius: '6px',
          pointerEvents: 'none',
          zIndex: Z_INDEX_CONFIG.SELECTED_NODES,
        }} />
      )}
    </div>
  );
};