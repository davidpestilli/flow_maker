// PainelResumo/FlowCardHeader.tsx - Header do FlowCard
import React from 'react';
import type { Node } from "reactflow";
import FlowBadge from "../FlowBadge";
import { formatDate, getFlowIcon } from "./FlowCardUtils";

interface FlowCardHeaderProps {
  title: string;
  publishedAt: Date;
  nodes: Node[];
  isSubflow: boolean;
}

export const FlowCardHeader: React.FC<FlowCardHeaderProps> = ({
  title,
  publishedAt,
  nodes,
  isSubflow
}) => {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ fontSize: '1.875rem' }}>{getFlowIcon(nodes)}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <h3 style={{ 
              fontWeight: '600', 
              color: '#1f2937', 
              fontSize: '1.125rem', 
              margin: 0,
              wordBreak: 'break-word',
              hyphens: 'auto',
              lineHeight: '1.4',
              maxHeight: '3.36em',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical' as any,
              flex: '1 1 auto'
            }}>
              {title}
            </h3>
            
            {/* NOVA TARJA DE TIPO */}
            <FlowBadge isSubflow={isSubflow} size="sm" variant="solid" />
          </div>
          
          <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
            Publicado em {formatDate(publishedAt)}
          </p>
        </div>
      </div>
    </div>
  );
};