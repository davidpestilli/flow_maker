// PainelResumo/FlowCardStats.tsx - Estatísticas do FlowCard
import React from 'react';
import type { Node, Edge } from "reactflow";

interface FlowCardStatsProps {
  nodes: Node[];
  edges: Edge[];
}

export const FlowCardStats: React.FC<FlowCardStatsProps> = ({ nodes, edges }) => {
  return (
    <>
      {/* Estatísticas do Fluxo */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#dbeafe', borderRadius: '8px' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#2563eb' }}>
            {nodes.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#3b82f6' }}>Nós</div>
        </div>
        <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#f3e8ff', borderRadius: '8px' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#9333ea' }}>
            {edges.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#a855f7' }}>Conexões</div>
        </div>
      </div>

      {/* Preview dos tipos de nós */}
      <div style={{ marginBottom: '16px' }}>
        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '8px' }}>Elementos:</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {Array.from(new Set(nodes.map(node => node.data.label))).map((type) => (
            <span 
              key={type}
              style={{
                padding: '2px 8px',
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                fontSize: '0.75rem',
                borderRadius: '9999px'
              }}
            >
              {type}
            </span>
          ))}
        </div>
      </div>
    </>
  );
};