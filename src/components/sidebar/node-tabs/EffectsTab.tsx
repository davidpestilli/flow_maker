// components/sidebar/node-tabs/EffectsTab.tsx
import React from 'react';

interface EffectsTabProps {
  nodeData: any;
  updateNodeData: (updates: any) => void;
}

export const EffectsTab: React.FC<EffectsTabProps> = ({ nodeData, updateNodeData }) => (
  <div className="space-y-4">
    {/* Opacidade do Nó */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Opacidade: {Math.round(nodeData.nodeOpacity * 100)}%
      </label>
      <input
        type="range"
        min="0.1"
        max="1"
        step="0.05"
        value={nodeData.nodeOpacity}
        onChange={(e) => updateNodeData({ nodeOpacity: parseFloat(e.target.value) })}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>10%</span>
        <span>100%</span>
      </div>
    </div>

    {/* Sombra */}
    <div>
      <label className="flex items-center space-x-2 cursor-pointer">
        <input
          type="checkbox"
          checked={nodeData.hasShadow}
          onChange={(e) => updateNodeData({ hasShadow: e.target.checked })}
          className="w-4 h-4 text-blue-600"
        />
        <span className="text-sm font-medium text-gray-700">Sombra</span>
      </label>
      
      {nodeData.hasShadow && (
        <div className="mt-2">
          <label className="block text-sm text-gray-600 mb-1">
            Intensidade: {Math.round(nodeData.shadowOpacity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.05"
            value={nodeData.shadowOpacity}
            onChange={(e) => updateNodeData({ shadowOpacity: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0%</span>
            <span>50%</span>
          </div>
        </div>
      )}
    </div>
  </div>
);