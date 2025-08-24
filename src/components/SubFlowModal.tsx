// components/SubFlowModal.tsx
import React, { useEffect, useState } from 'react';
import { downloadCurrentFlowImage } from '../utils/downloadFlowImage';

// Import dinâmico para evitar circular dependency
const InteractiveFlowViewer = React.lazy(() => import('./InteractiveFlowViewer'));

interface SubFlowModalProps {
  subFlow: any;
  publishedFlows: any[];
  onClose: () => void;
  level?: number; // Nível de aninhamento (1, 2, 3...)
}

export const SubFlowModal = ({ subFlow, publishedFlows, onClose, level = 1 }: SubFlowModalProps) => {
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);
  const [modalId] = useState(() => `subflow-modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  // Handler para download PNG
  const handleDownloadPng = async () => {
    if (!subFlow) return;
    
    setIsDownloadingPng(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Estratégia 1: Tentar usar o ID específico deste modal
      const currentModal = document.getElementById(modalId);
      if (currentModal) {
        await downloadCurrentFlowImage(subFlow, `#${modalId}`);
      } else {
        // Estratégia 2: Fallback - procurar o modal com maior z-index
        await downloadCurrentFlowImage(subFlow);
      }
    } catch (error) {
      alert(`Erro ao baixar PNG do subfluxo:\n\n${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsDownloadingPng(false);
    }
  };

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

  const zIndex = 60 + level; // Z-index incremental por nível

  return (
    <div 
      id={modalId}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
        zIndex: zIndex // Z-index incremental baseado no nível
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
            {/* Botão Download PNG */}
            <button
              onClick={handleDownloadPng}
              disabled={isDownloadingPng}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isDownloadingPng ? '#7c3aed' : '#8b5cf6',
                color: 'white',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: isDownloadingPng ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              title="Baixar PNG do subfluxo completo"
            >
              {isDownloadingPng ? (
                <>⏳ Gerando PNG...</>
              ) : (
                <>🖼️ Download PNG</>
              )}
            </button>
            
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
              subFlowLevel={level}
            />
          </React.Suspense>
        </div>
      </div>
    </div>
  );
};