import { useEffect } from "react";
import type { Node } from "reactflow";

export const useZIndexManagement = (nodes: Node[]) => {
  useEffect(() => {
    const enforceZIndexHierarchy = () => {
      // Força containers para z-index baixo
      const containers = document.querySelectorAll(
        '.react-flow__node[data-id*="poolHorizontal"], .react-flow__node[data-id*="poolVertical"], .react-flow__node[data-id*="container"], .react-flow__node[data-id*="list"]'
      );
      
      containers.forEach(container => {
        const element = container as HTMLElement;
        const isSelected = element.classList.contains('selected');
        element.style.zIndex = isSelected ? '3' : '2';
      });

      // Força nós normais para z-index alto
      const normalNodes = document.querySelectorAll(
        '.react-flow__node[data-id*="square-"], .react-flow__node[data-id*="circle-"], .react-flow__node[data-id*="ellipse-"], .react-flow__node[data-id*="triangle-"], .react-flow__node[data-id*="diamond-"], .react-flow__node[data-id*="parallelogram-"]'
      );
      
      normalNodes.forEach(node => {
        const element = node as HTMLElement;
        const isSelected = element.classList.contains('selected');
        element.style.zIndex = isSelected ? '14' : '12';
      });
    };

    // Executa após mudanças
    const timer = setTimeout(enforceZIndexHierarchy, 100);
    
    // Monitora mudanças contínuas
    const interval = setInterval(enforceZIndexHierarchy, 2000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [nodes]);
};