// PainelResumo/nodeSections.tsx - Renderização de seções de nós normais
import React from "react";
import { SectionHeader } from '../sidebar/SectionHeader';
import CustomTemplateSystem from '../CustomTemplateSystem';
import InteractionsTab from '../InteractionsTab';
import { StyleTab } from '../sidebar/node-tabs/StyleTab';
import { TextTab } from '../sidebar/node-tabs/TextTab';
import { LayoutTab } from '../sidebar/node-tabs/LayoutTab';
import { EffectsTab } from '../sidebar/node-tabs/EffectsTab';

// Importar interface do arquivo de tipos
import type { SectionProps } from './types';

// Renderizar seção de templates para nós
export const renderNodeTemplatesSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Templates"
      icon="🎭"
      isExpanded={props.expandedNodeGroups.templates}
      onClick={() => props.toggleNodeGroup('templates')}
    />
    {props.expandedNodeGroups.templates && (
      <div className="mt-2 pl-2">
        <CustomTemplateSystem
          selectedNode={props.selectedNode}
          selectedEdge={props.selectedEdge}
          selectedNodes={props.selectedNodes}
          selectedEdges={props.selectedEdges}
          globalTemplate={props.globalTemplate}
          showTemplateSuccess={props.showTemplateSuccess}
          onCopyNodeTemplate={props.onCopyNodeTemplate}
          onCopyEdgeTemplate={props.onCopyEdgeTemplate}
          onApplyNodeTemplate={props.onApplyNodeTemplate}
          onApplyEdgeTemplate={props.onApplyEdgeTemplate}
          onClearTemplate={props.onClearTemplate}
          currentNodeData={props.nodeData}
          currentEdgeData={props.edgeData}
        />
      </div>
    )}
  </div>
);

// Renderizar seção de texto e tipografia
export const renderNodeTextSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Texto e Tipografia"
      icon="📝"
      isExpanded={props.expandedNodeGroups.textTypography}
      onClick={() => props.toggleNodeGroup('textTypography')}
    />
    {props.expandedNodeGroups.textTypography && (
      <div className="mt-2 pl-2">
        <TextTab nodeData={props.nodeData} updateNodeData={props.updateNodeData} />
      </div>
    )}
  </div>
);

// Renderizar seção de aparência e cores
export const renderNodeAppearanceSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Aparência e Cores"
      icon="🎨"
      isExpanded={props.expandedNodeGroups.appearance}
      onClick={() => props.toggleNodeGroup('appearance')}
    />
    {props.expandedNodeGroups.appearance && (
      <div className="mt-2 pl-2">
        <StyleTab nodeData={props.nodeData} updateNodeData={props.updateNodeData} />
      </div>
    )}
  </div>
);

// Renderizar seção de dimensões e layout
export const renderNodeDimensionsSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Dimensões e Layout"
      icon="📐"
      isExpanded={props.expandedNodeGroups.dimensions}
      onClick={() => props.toggleNodeGroup('dimensions')}
    />
    {props.expandedNodeGroups.dimensions && (
      <div className="mt-2 pl-2">
        <LayoutTab nodeData={props.nodeData} updateNodeData={props.updateNodeData} />
      </div>
    )}
  </div>
);

// Renderizar seção de efeitos
export const renderNodeEffectsSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Efeitos"
      icon="✨"
      isExpanded={props.expandedNodeGroups.effects}
      onClick={() => props.toggleNodeGroup('effects')}
    />
    {props.expandedNodeGroups.effects && (
      <div className="mt-2 pl-2">
        <EffectsTab nodeData={props.nodeData} updateNodeData={props.updateNodeData} />
      </div>
    )}
  </div>
);

// Renderizar seção de ações e interações
export const renderNodeActionsSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Ações e Interações"
      icon="⚡"
      isExpanded={props.expandedNodeGroups.actions}
      onClick={() => props.toggleNodeGroup('actions')}
    />
    {props.expandedNodeGroups.actions && (
      <div className="mt-2 pl-2">
        <InteractionsTab
          selectedNode={props.selectedNode}
          nodeData={props.nodeData}
          updateNodeData={props.updateNodeData}
          publishedFlows={props.publishedFlows}
        />
      </div>
    )}
  </div>
);