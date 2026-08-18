import { useMemo, useRef } from "react";
import type { NodeProps } from "reactflow";
import CustomNode from "../../components/CustomNode";
import ContainerNode from '../../components/ContainerNode';
import TextBoxNode from '../../components/TextBoxNode';

export const useNodeFactory = (
  handleNodeTextUpdate: (nodeId: string, newText: string) => void,
  handleContainerDataUpdate: (nodeId: string, data: unknown) => void,
  handleNodeResize?: (nodeId: string, width: number, height: number) => void
) => {
  // Usar refs para manter referências estáveis das funções
  const textUpdateRef = useRef(handleNodeTextUpdate);
  const containerUpdateRef = useRef(handleContainerDataUpdate);
  const nodeResizeRef = useRef(handleNodeResize);

  // Atualizar refs quando as funções mudarem
  textUpdateRef.current = handleNodeTextUpdate;
  containerUpdateRef.current = handleContainerDataUpdate;
  nodeResizeRef.current = handleNodeResize;

  const nodeTypes = useMemo(() => {
    return {
      custom: (props: NodeProps) => {
        return <CustomNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />;
      },
      
      containerSimple: (props: NodeProps) => {
        return (
          <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
        );
      },
      
      poolHorizontal3: (props: NodeProps) => {
        return (
          <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
        );
      },
      
      poolHorizontalAlt: (props: NodeProps) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      poolVertical3: (props: NodeProps) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      poolVerticalAlt: (props: NodeProps) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      listContainer: (props: NodeProps) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),

      textBox: (props: NodeProps) => (
        <TextBoxNode 
          {...props} 
          onTextUpdate={textUpdateRef.current} 
          onNodeResize={nodeResizeRef.current}
        />
      ),

      textBoxDotted: (props: NodeProps) => (
        <TextBoxNode 
          {...props} 
          onTextUpdate={textUpdateRef.current} 
          onNodeResize={nodeResizeRef.current}
        />
      )
    };
  }, []); // Dependências removidas pois usamos refs para estabilidade

  return { nodeTypes };
};