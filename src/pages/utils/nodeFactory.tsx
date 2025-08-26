import { useMemo, useRef } from "react";
import CustomNode from "../../components/CustomNode";
import ContainerNode from '../../components/ContainerNode';
import TextBoxNode from '../../components/TextBoxNode';

export const useNodeFactory = (
  handleNodeTextUpdate: Function,
  handleContainerDataUpdate: Function,
  handleNodeResize?: Function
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
      custom: (props: any) => {
        return <CustomNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />;
      },
      
      containerSimple: (props: any) => {
        return (
          <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
        );
      },
      
      poolHorizontal3: (props: any) => {
        return (
          <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
        );
      },
      
      poolHorizontalAlt: (props: any) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      poolVertical3: (props: any) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      poolVerticalAlt: (props: any) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),
      
      listContainer: (props: any) => (
        <ContainerNode {...props} onTextUpdate={textUpdateRef.current} onContainerDataUpdate={containerUpdateRef.current} />
      ),

      textBox: (props: any) => (
        <TextBoxNode 
          {...props} 
          onTextUpdate={textUpdateRef.current} 
          onNodeResize={nodeResizeRef.current}
        />
      )
    };
  }, []); // Dependências vazias já que usamos refs

  return { nodeTypes };
};