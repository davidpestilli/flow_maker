// components/sidebar/NodeEditingSection.tsx
import React, { useState } from 'react';
import CustomTemplateSystem from '../CustomTemplateSystem';
import InteractionsTab from '../InteractionsTab';
import { TabButton } from './TabButton';
import { StyleTab } from './node-tabs/StyleTab';
import { TextTab } from './node-tabs/TextTab';
import { LayoutTab } from './node-tabs/LayoutTab';
import { EffectsTab } from './node-tabs/EffectsTab';
import type { Node, Edge } from "reactflow";

interface NodeEditingSectionProps {
  selectedNode: Node;
  selectedEdge: Edge | null;
  selectedNodes: Node[];
  selectedEdges: Edge[];
  nodeData: any;
  updateNodeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  currentEdgeData: any;
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
}

export const NodeEditingSection: React.FC<NodeEditingSectionProps> = ({
  selectedNode,
  selectedEdge,
  selectedNodes,
  selectedEdges,
  nodeData,
  updateNodeData,
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  currentEdgeData,
  publishedFlows = []
}) => {
  const [activeTab, setActiveTab] = useState("style");

  return (
    <div className="space-y-4">
      {/* Subseção: Sistema de Templates */}
      <div>
        <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
          🎭 Templates
        </h4>
        <CustomTemplateSystem
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          selectedNodes={selectedNodes}
          selectedEdges={selectedEdges}
          globalTemplate={globalTemplate}
          showTemplateSuccess={showTemplateSuccess}
          onCopyNodeTemplate={onCopyNodeTemplate}
          onCopyEdgeTemplate={onCopyEdgeTemplate}
          onApplyNodeTemplate={onApplyNodeTemplate}
          onApplyEdgeTemplate={onApplyEdgeTemplate}
          onClearTemplate={onClearTemplate}
          currentNodeData={nodeData}
          currentEdgeData={currentEdgeData}
        />
      </div>

      {/* Subseção: Abas de Edição */}
      <div>
        <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
          🔧 Propriedades
        </h4>
        
        {/* Abas para Nós */}
        <div className="border-b border-gray-200 -mx-4 mb-4">
          <nav className="flex px-4 overflow-x-auto">
            <TabButton 
              id="style" 
              label="Estilo" 
              icon="🎨" 
              isActive={activeTab === "style"} 
              onClick={setActiveTab}
            />
            <TabButton 
              id="text" 
              label="Texto" 
              icon="📝" 
              isActive={activeTab === "text"} 
              onClick={setActiveTab}
            />
            <TabButton 
              id="layout" 
              label="Layout" 
              icon="📐" 
              isActive={activeTab === "layout"} 
              onClick={setActiveTab}
            />
            <TabButton 
              id="effects" 
              label="Efeitos" 
              icon="✨" 
              isActive={activeTab === "effects"} 
              onClick={setActiveTab}
            />
            <TabButton 
              id="interactions" 
              label="Interações" 
              icon="🎯" 
              isActive={activeTab === "interactions"} 
              onClick={setActiveTab}
            />
          </nav>
        </div>

        {/* Conteúdo das abas */}
        <div>
          {activeTab === "style" && (
            <StyleTab nodeData={nodeData} updateNodeData={updateNodeData} />
          )}

          {activeTab === "text" && (
            <TextTab nodeData={nodeData} updateNodeData={updateNodeData} />
          )}

          {activeTab === "layout" && (
            <LayoutTab nodeData={nodeData} updateNodeData={updateNodeData} />
          )}

          {activeTab === "effects" && (
            <EffectsTab nodeData={nodeData} updateNodeData={updateNodeData} />
          )}

          {activeTab === "interactions" && (
            <InteractionsTab
              selectedNode={selectedNode}
              nodeData={nodeData}
              updateNodeData={updateNodeData}
              publishedFlows={publishedFlows}
            />
          )}
        </div>
      </div>
    </div>
  );
};