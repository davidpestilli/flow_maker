// SelectionBox.tsx - Componente para área de seleção visual
import React from 'react';

interface SelectionBoxProps {
  startPosition: { x: number; y: number };
  currentPosition: { x: number; y: number };
  isVisible: boolean;
}

export const SelectionBox: React.FC<SelectionBoxProps> = ({
  startPosition,
  currentPosition,
  isVisible
}) => {
  if (!isVisible) return null;

  const left = Math.min(startPosition.x, currentPosition.x);
  const top = Math.min(startPosition.y, currentPosition.y);
  const width = Math.abs(currentPosition.x - startPosition.x);
  const height = Math.abs(currentPosition.y - startPosition.y);

  return (
    <div
      style={{
        position: 'absolute',
        left: left,
        top: top,
        width: width,
        height: height,
        border: '2px dashed #3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        pointerEvents: 'none',
        zIndex: 1000,
        borderRadius: '4px'
      }}
    />
  );
};