// ContainerStyleTab.tsx - Orquestrador (Refatorado)
import React from 'react';
import type { ContainerData } from '../types/containers';

// Importações dos módulos refatorados
import { ContainerStyleTabView } from './ContainerStyle/ContainerStyleTabView';

// Interface mantida igual
interface ContainerStyleTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

// Componente orquestrador que apenas reexporta o componente principal
export const ContainerStyleTab: React.FC<ContainerStyleTabProps> = (props) => {
  return <ContainerStyleTabView {...props} />;
};