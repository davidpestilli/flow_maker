// ContainerNode.tsx - Componente principal para renderizar containers (ORQUESTRADOR)
import React from 'react';
import type { NodeProps } from 'reactflow';
import type { ContainerData } from '../types/containers';

// Imports dos módulos refatorados
import { ContainerNodeCore } from './ContainerNode/ContainerNodeCore';
import { useContainerEditLogic } from './ContainerNode/useContainerEditLogic';
import { ContainerRenderer } from './ContainerNode/ContainerRenderer';

// Interface principal (mantida igual)
interface ContainerNodeProps extends NodeProps {
  data: {
    label: string;
    containerData: ContainerData;
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: number;
    fontWeight?: string;
    zIndex?: number;
  };
  onTextUpdate?: (nodeId: string, newText: string) => void;
  onContainerDataUpdate?: (nodeId: string, newContainerData: ContainerData) => void;
}

// Componente orquestrador - apenas coordena os módulos
const ContainerNode: React.FC<ContainerNodeProps> = (props) => {
  // Delegar toda a lógica para o módulo core
  const editLogic = useContainerEditLogic(props);
  
  return (
    <ContainerNodeCore
      {...props}
      editLogic={editLogic}
      renderer={ContainerRenderer}
    />
  );
};

export default ContainerNode;