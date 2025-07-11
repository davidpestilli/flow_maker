// ContainerStyleTabView.tsx - Componente principal da tab de estilos de container
import React, { useState } from 'react';
import type { ContainerData } from '../../types/containers';
import { useContainerDataUpdate } from '../../hooks/useContainerDataUpdate';

// Importações dos componentes de seção
import { GeneralStyleSection } from './GeneralStyleSection';
import { TitleStyleSection } from './TitleStyleSection';
import { BorderStyleSection } from './BorderStyleSection';
import { DimensionsSection } from './DimensionsSection';
import { ContainerInfoSection } from './ContainerInfoSection';

// Importações das constantes
import { initialExpandedSections } from './ContainerStyleConstants';

interface ContainerStyleTabViewProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerStyleTabView: React.FC<ContainerStyleTabViewProps> = ({
  containerData,
  onUpdate
}) => {
  const safeUpdate = useContainerDataUpdate(containerData, onUpdate);

  const [expandedSections, setExpandedSections] = useState(initialExpandedSections);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-4">
        🎨 Estilos do Container
      </div>

      {/* Seção Geral */}
      <GeneralStyleSection
        containerData={containerData}
        safeUpdate={safeUpdate}
        isExpanded={expandedSections.general}
        onToggle={() => toggleSection('general')}
      />

      {/* Seção Título */}
      <TitleStyleSection
        containerData={containerData}
        safeUpdate={safeUpdate}
        isExpanded={expandedSections.title}
        onToggle={() => toggleSection('title')}
      />

      {/* Seção Bordas */}
      <BorderStyleSection
        containerData={containerData}
        safeUpdate={safeUpdate}
        isExpanded={expandedSections.border}
        onToggle={() => toggleSection('border')}
      />

      {/* Seção Dimensões */}
      <DimensionsSection
        containerData={containerData}
        safeUpdate={safeUpdate}
        isExpanded={expandedSections.dimensions}
        onToggle={() => toggleSection('dimensions')}
      />

      {/* Informações do Container */}
      <ContainerInfoSection containerData={containerData} />
    </div>
  );
};