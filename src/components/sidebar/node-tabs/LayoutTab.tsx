// components/sidebar/node-tabs/LayoutTab.tsx
import React from 'react';

interface LayoutTabProps {
  nodeData: any;
  updateNodeData: (updates: any) => void;
}

export const LayoutTab: React.FC<LayoutTabProps> = ({ nodeData, updateNodeData }) => (
  <div className="space-y-4">
    {/* Largura */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Largura
      </label>
      <div className="flex gap-2">
        <input
          type="number"
          value={nodeData.nodeWidth === "auto" ? "" : nodeData.nodeWidth}
          onChange={(e) => updateNodeData({ nodeWidth: e.target.value || "auto" })}
          placeholder="Auto"
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
        />
        <button
          onClick={() => updateNodeData({ nodeWidth: "auto" })}
          className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
        >
          Auto
        </button>
      </div>
    </div>

    {/* Altura */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Altura
      </label>
      <div className="flex gap-2">
        <input
          type="number"
          value={nodeData.nodeHeight === "auto" ? "" : nodeData.nodeHeight}
          onChange={(e) => updateNodeData({ nodeHeight: e.target.value || "auto" })}
          placeholder="Auto"
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
        />
        <button
          onClick={() => updateNodeData({ nodeHeight: "auto" })}
          className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
        >
          Auto
        </button>
      </div>
    </div>

    {/* Espaçamento Interno */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Espaçamento Interno: {nodeData.padding}px
      </label>
      <input
        type="range"
        min="8"
        max="32"
        value={nodeData.padding}
        onChange={(e) => updateNodeData({ padding: parseInt(e.target.value) })}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>8px</span>
        <span>32px</span>
      </div>
    </div>
  </div>
);