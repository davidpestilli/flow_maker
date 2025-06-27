import { useMemo } from "react";
import CustomNode from "../../components/CustomNode";
import ContainerNode from '../../components/ContainerNode';

export const useNodeFactory = (
  handleNodeTextUpdate: Function,
  handleContainerDataUpdate: Function
) => {
  const nodeTypes = useMemo(() => {
    return {
      custom: (props: any) => {
        return <CustomNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />;
      },
      
      containerSimple: (props: any) => {
        return (
          <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
        );
      },
      
      poolHorizontal3: (props: any) => {
        return (
          <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
        );
      },
      
      poolHorizontalAlt: (props: any) => (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      ),
      
      poolVertical3: (props: any) => (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      ),
      
      poolVerticalAlt: (props: any) => (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      ),
      
      listContainer: (props: any) => (
        <ContainerNode {...props} onTextUpdate={handleNodeTextUpdate} onContainerDataUpdate={handleContainerDataUpdate} />
      )
    };
  }, [handleNodeTextUpdate, handleContainerDataUpdate]);

  return { nodeTypes };
};