// PainelResumo/sectionRenderers.tsx - Renderizadores principais de seções
import React from "react";
import {
  renderContainerIndicator,
  renderContainerTemplatesSection,
  renderContainerStyleSection,
  renderContainerLanesSection,
  renderContainerContentSection,
  renderContainerInfo
} from './containerSections';
import {
  renderNodeTemplatesSection,
  renderNodeTextSection,
  renderNodeAppearanceSection,
  renderNodeDimensionsSection,
  renderNodeEffectsSection,
  renderNodeActionsSection
} from './nodeSections';
import {
  renderEdgeTemplatesSection,
  renderEdgeTextSection,
  renderEdgeAppearanceSection,
  renderEdgeBehaviorSection,
  renderEdgeActionsSection
} from './edgeSections';

// Importar interface do arquivo de tipos
import type { SectionProps } from './types';

// Renderizar seção completa de container
export const renderContainerSection = (props: SectionProps) => (
  <div className="space-y-4">
    {/* Indicador de Tipo de Container */}
    {renderContainerIndicator(props.selectedNode)}

    {/* Grupo: Templates para Containers */}
    {renderContainerTemplatesSection(props)}

    {/* Grupo: Estilo do Container */}
    {renderContainerStyleSection(props)}

    {/* Grupo: Lanes (apenas para pools) */}
    {renderContainerLanesSection(props)}

    {/* Grupo: Conteúdo (apenas para listas) */}
    {renderContainerContentSection(props)}

    {/* Informações do Container */}
    {renderContainerInfo(props.selectedNode)}
  </div>
);

// Renderizar seção completa de nó normal
export const renderNodeSection = (props: SectionProps) => (
  <div className="space-y-4">
    {/* Grupo: Templates */}
    {renderNodeTemplatesSection(props)}

    {/* Grupo: Texto e Tipografia */}
    {renderNodeTextSection(props)}

    {/* Grupo: Aparência e Cores */}
    {renderNodeAppearanceSection(props)}

    {/* Grupo: Dimensões e Layout */}
    {renderNodeDimensionsSection(props)}

    {/* Grupo: Efeitos */}
    {renderNodeEffectsSection(props)}

    {/* Grupo: Ações e Interações */}
    {renderNodeActionsSection(props)}
  </div>
);

// Renderizar seção completa de conexão
export const renderEdgeSection = (props: SectionProps) => (
  <div className="space-y-4">
    {/* Grupo: Templates */}
    {renderEdgeTemplatesSection(props)}

    {/* Grupo: Texto da Conexão */}
    {renderEdgeTextSection(props)}

    {/* Grupo: Aparência da Conexão */}
    {renderEdgeAppearanceSection(props)}

    {/* Grupo: Comportamento */}
    {renderEdgeBehaviorSection(props)}

    {/* Grupo: Ações */}
    {renderEdgeActionsSection(props)}
  </div>
);

// Renderizar seção vazia quando nada está selecionado
export const renderEmptySection = () => (
  <div className="text-center py-8">
    <div className="text-gray-400 text-4xl mb-4">🎨</div>
    <p className="text-sm text-gray-500 mb-2">
      Selecione um elemento para editá-lo
    </p>
    <p className="text-xs text-gray-400">
      Clique em um nó, container ou conexão para ver as opções de personalização
    </p>
  </div>
);