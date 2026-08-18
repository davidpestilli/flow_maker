// FlowViewerModal.tsx - Modal para visualização interativa de fluxogramas
import { useEffect, useState } from 'react';
import type { Node, Edge } from "reactflow";
import InteractiveFlowViewer from './InteractiveFlowViewer';
import FlowNavigationBreadcrumb from './FlowNavigationBreadcrumb';
import { downloadCurrentFlowImage } from '../utils/downloadFlowImage';
import { useFlowNavigation } from '../hooks/useFlowNavigation';
import { toFlowNavEntry } from '../types/flowNavigation';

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

  const rootEntry = viewingFlow ? toFlowNavEntry(viewingFlow) : null;
  const {
    stack,
    activeIndex,
    activeFlow,
    pushFlow,
    navigateToIndex,
    isAtRoot,
  } = useFlowNavigation(rootEntry);

  const handleDownloadPng = async () => {
    if (!activeFlow) return;

    setIsDownloadingPng(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      await downloadCurrentFlowImage(activeFlow);
    } catch (error) {
      alert(`Erro ao baixar PNG do fluxograma:\n\n${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsDownloadingPng(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !viewingFlow) return;

      if (activeIndex > 0) {
        navigateToIndex(activeIndex - 1);
      } else {
        onClose();
      }
    };

    if (viewingFlow) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [viewingFlow, onClose, activeIndex, navigateToIndex]);

  if (!viewingFlow || !activeFlow) return null;

  const headerBg = isAtRoot ? '#1f2937' : '#059669';
  const statusLabel = isAtRoot
    ? 'Principal - Modo Interativo Fullscreen'
    : `Subfluxo · Nível ${activeIndex}`;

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
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '2px solid #e5e7eb',
          backgroundColor: headerBg,
          color: 'white',
          minHeight: '60px',
          gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, flex: 1 }}>
            <FlowNavigationBreadcrumb
              stack={stack}
              activeIndex={activeIndex}
              onNavigate={navigateToIndex}
              tone="dark"
            />
            <span style={{
              fontSize: '0.875rem',
              color: '#10b981',
              backgroundColor: '#064e3b',
              padding: '4px 12px',
              borderRadius: '20px',
              fontWeight: '500',
              flexShrink: 0,
            }}>
              {statusLabel}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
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
              title="Baixar PNG do fluxograma visível"
            >
              {isDownloadingPng ? <>⏳ Gerando PNG...</> : <>🖼️ Download PNG</>}
            </button>

            <button
              onClick={activeIndex > 0 ? () => navigateToIndex(activeIndex - 1) : onClose}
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
              title={activeIndex > 0 ? 'Voltar um nível (ESC)' : 'Fechar Fullscreen (ESC)'}
            >
              ✕
            </button>
          </div>
        </div>

        <div style={{ 
          flex: 1, 
          position: 'relative',
          height: 'calc(100vh - 60px)',
          backgroundColor: '#f8fafc'
        }}>
          <InteractiveFlowViewer
            key={activeFlow.id}
            flow={activeFlow}
            publishedFlows={publishedFlows}
            onClose={onClose}
            navigationStack={stack}
            activeNavigationIndex={activeIndex}
            onOpenSubFlow={pushFlow}
            onNavigateToIndex={navigateToIndex}
          />
        </div>
      </div>
    </div>
  );
};

export default FlowViewerModal;
