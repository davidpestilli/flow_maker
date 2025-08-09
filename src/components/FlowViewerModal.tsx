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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50
      }}
      onClick={onClose}
    >
      <div 
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          width: '95vw',
          height: '90vh',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header do Modal */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
            🎯 {viewingFlow.title} - Modo Interativo
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Botão Download PNG */}
            <button
              onClick={handleDownloadPng}
              disabled={isDownloadingPng}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #8b5cf6',
                backgroundColor: isDownloadingPng ? '#a78bfa' : '#8b5cf6',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: '500',
                cursor: isDownloadingPng ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              title="Baixar PNG do fluxograma completo"
            >
              {isDownloadingPng ? (
                <>⏳ Gerando...</>
              ) : (
                <>🖼️ Baixar PNG</>
              )}
            </button>
            
            <span style={{
              fontSize: '0.75rem',
              color: '#6b7280',
              backgroundColor: '#f3f4f6',
              padding: '2px 8px',
              borderRadius: '4px'
            }}>
              ESC para fechar
            </span>
            <button
              onClick={onClose}
              style={{
                color: '#9ca3af',
                fontSize: '1.25rem',
                fontWeight: 'bold',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title="Fechar (ESC)"
            >
              ✕
            </button>
          </div>
        </div>
        
        {/* Área do Visualizador */}
        <div style={{ height: 'calc(90vh - 80px)', position: 'relative' }}>
          <InteractiveFlowViewer
            flow={viewingFlow}
            publishedFlows={publishedFlows}
            onClose={onClose}
          />
          
          {/* Botão de Fechar Flutuante */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              backgroundColor: '#ef4444',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '8px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              transition: 'background-color 0.2s',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: 'none',
              cursor: 'pointer'
            }}
            title="Fechar visualizador (ESC)"
          >
            <span>✕</span>
            <span style={{ fontSize: '0.875rem' }}>Fechar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlowViewerModal;