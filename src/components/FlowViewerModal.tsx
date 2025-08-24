// FlowViewerModal.tsx - Modal para visualização interativa de fluxogramas
import { useEffect, useState } from 'react';
import type { Node, Edge } from "reactflow";
import InteractiveFlowViewer from './InteractiveFlowViewer';
import { downloadCurrentFlowImage } from '../utils/downloadFlowImage';

interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
}

interface FlowViewerModalProps {
  viewingFlow: PublishedFlow | null;
  publishedFlows: PublishedFlow[];
  onClose: () => void;
}

const FlowViewerModal = ({ viewingFlow, publishedFlows, onClose }: FlowViewerModalProps) => {
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);

  // Handler para download PNG
  const handleDownloadPng = async () => {
    if (!viewingFlow) return;
    
    setIsDownloadingPng(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      await downloadCurrentFlowImage(viewingFlow);
    } catch (error) {
      alert(`Erro ao baixar PNG do fluxograma:\n\n${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsDownloadingPng(false);
    }
  };

  // Fechar com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && viewingFlow) {
        onClose();
      }
    };

    if (viewingFlow) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [viewingFlow, onClose]);

  if (!viewingFlow) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
        zIndex: 50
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
        {/* Header do Modal - Fullscreen */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '2px solid #e5e7eb',
          backgroundColor: '#1f2937',
          color: 'white',
          minHeight: '60px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', margin: 0 }}>
              🎯 {viewingFlow.title}
            </h3>
            <span style={{
              fontSize: '0.875rem',
              color: '#10b981',
              backgroundColor: '#064e3b',
              padding: '4px 12px',
              borderRadius: '20px',
              fontWeight: '500'
            }}>
              Principal - Modo Interativo Fullscreen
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
              title="Baixar PNG do fluxograma completo"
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
              title="Fechar Fullscreen (ESC)"
            >
              ✕
            </button>
          </div>
        </div>
        
        {/* Área do Visualizador - Fullscreen */}
        <div style={{ 
          flex: 1, 
          position: 'relative',
          height: 'calc(100vh - 60px)',
          backgroundColor: '#f8fafc'
        }}>
          <InteractiveFlowViewer
            flow={viewingFlow}
            publishedFlows={publishedFlows}
            onClose={onClose}
          />
          
          
        </div>
      </div>
    </div>
  );
};

export default FlowViewerModal;