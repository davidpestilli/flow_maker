// components/SubFlowModal.tsx
import React, { useEffect } from 'react';

// Import dinâmico para evitar circular dependency
const InteractiveFlowViewer = React.lazy(() => import('./InteractiveFlowViewer'));

interface SubFlowModalProps {
  subFlow: any;
  publishedFlows: any[];
  onClose: () => void;
}

export const SubFlowModal = ({ subFlow, publishedFlows, onClose }: SubFlowModalProps) => {
  // Fechar com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
        zIndex: 60 // Maior que o modal principal
      }}
    >
      <div 
        style={{
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header do Subfluxo - Fullscreen */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '2px solid #e5e7eb',
          backgroundColor: '#059669', // Verde para diferenciar do principal
          color: 'white',
          minHeight: '60px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', margin: 0 }}>
              🔗 {subFlow.title}
            </h3>
            <span style={{
              fontSize: '0.875rem',
              color: '#10b981',
              backgroundColor: '#064e3b',
              padding: '4px 12px',
              borderRadius: '20px',
              fontWeight: '500'
            }}>
              Subfluxo - Modo Interativo Fullscreen
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={onClose}
              style={{
                color: '#ef4444',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                border: '2px solid #ef4444',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ef4444';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#ef4444';
              }}
              title="Voltar ao Fluxo Principal (ESC)"
            >
              ✕
            </button>
          </div>
        </div>
        
        {/* Área do Sub-fluxograma - Fullscreen */}
        <div style={{ 
          flex: 1, 
          position: 'relative',
          height: 'calc(100vh - 60px)',
          backgroundColor: '#f8fafc'
        }}>
          <React.Suspense fallback={
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              height: '100%',
              fontSize: '1.125rem',
              color: '#6b7280' 
            }}>
              Carregando subfluxo...
            </div>
          }>
            <InteractiveFlowViewer
              flow={subFlow}
              publishedFlows={publishedFlows}
              onClose={() => {}} // Não fecha o modal principal
              isSubFlow={true}
            />
          </React.Suspense>
        </div>
      </div>
    </div>
  );
};