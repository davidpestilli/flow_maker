// src/components/FlowBadge.tsx - Componente da tarja de tipo de fluxo
import React from 'react';

interface FlowBadgeProps {
  /** Se true, mostra tarja de "Subfluxo", senão mostra "Principal" */
  isSubflow: boolean;
  /** Tamanho da tarja */
  size?: 'sm' | 'md';
  /** Estilo da tarja */
  variant?: 'solid' | 'outline';
}

const FlowBadge: React.FC<FlowBadgeProps> = ({ 
  isSubflow, 
  size = 'sm', 
  variant = 'solid' 
}) => {
  // Configurações para subfluxo
  const subflowConfig = {
    solid: {
      backgroundColor: '#dbeafe', // blue-100
      color: '#1e40af', // blue-800
      borderColor: '#3b82f6' // blue-500
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#1e40af', // blue-800
      borderColor: '#3b82f6' // blue-500
    }
  };

  // Configurações para fluxo principal
  const mainFlowConfig = {
    solid: {
      backgroundColor: '#dcfce7', // green-100
      color: '#166534', // green-800
      borderColor: '#22c55e' // green-500
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#166534', // green-800
      borderColor: '#22c55e' // green-500
    }
  };

  // Configurações de tamanho
  const sizeConfig = {
    sm: {
      padding: '2px 8px',
      fontSize: '0.75rem', // 12px
      lineHeight: '1rem'
    },
    md: {
      padding: '4px 12px',
      fontSize: '0.875rem', // 14px
      lineHeight: '1.25rem'
    }
  };

  const config = isSubflow ? subflowConfig[variant] : mainFlowConfig[variant];
  const sizes = sizeConfig[size];

  const badgeStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    backgroundColor: config.backgroundColor,
    color: config.color,
    border: `1px solid ${config.borderColor}`,
    borderRadius: '9999px', // rounded-full
    padding: sizes.padding,
    fontSize: sizes.fontSize,
    lineHeight: sizes.lineHeight,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease-in-out'
  };

  const icon = isSubflow ? '🔗' : '🏠';
  const text = isSubflow ? 'Subfluxo' : 'Principal';

  return (
    <span style={badgeStyle} title={`Este é um fluxo ${isSubflow ? 'subfluxo' : 'principal'}`}>
      <span style={{ fontSize: '0.75em' }}>{icon}</span>
      <span>{text}</span>
    </span>
  );
};

export default FlowBadge;