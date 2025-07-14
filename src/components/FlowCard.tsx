// FlowCard.tsx - Card individual de fluxograma (ORQUESTRADOR)
import { useState, useMemo } from "react";
import { isSubflow } from "../utils/flowUtils";

// Importar todos os componentes e utilitários fragmentados
import type { PublishedFlow, FlowCardProps } from "./FlowCardFiles/FlowCardTypes";
import { createCloneHandler } from "./FlowCardFiles/FlowCardActions";
import { FlowCardHeader } from "./FlowCardFiles/FlowCardHeader";
import { FlowCardStats } from "./FlowCardFiles/FlowCardStats";
import { FlowCardSaveStatus } from "./FlowCardFiles/FlowCardSaveStatus";
import { FlowCardActionButtons } from "./FlowCardFiles/FlowCardActionButtons";
import { FlowCardDeleteMenu } from "./FlowCardFiles//FlowCardDeleteMenu";

const FlowCard = ({
  flow,
  isSaving,
  saveResult,
  supabaseConnected,
  onView,
  onEdit,
  onClone,
  onShare,
  onSaveToSupabase,
  onDeleteLocal,
  onDeleteSupabase,
  allFlows,

isHighlighted = false,
}: FlowCardProps & { isHighlighted?: boolean }) => {
  const [deleteMenuOpen, setDeleteMenuOpen] = useState(false);
  const [isCloning, setIsCloning] = useState(false);

  // Memoizar se é subfluxo para evitar recálculos desnecessários
  const isFlowSubflow = useMemo(() => {
    return isSubflow(flow.id, allFlows);
  }, [flow.id, allFlows]);

  // Handler para clonagem com feedback visual
  const handleClone = createCloneHandler(onClone, setIsCloning);

  return (
<div 
  style={{
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: isHighlighted 
      ? '0 0 20px rgba(59, 130, 246, 0.6), 0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: isHighlighted 
      ? '2px solid #3b82f6'
      : '1px solid #e5e7eb',
    transition: 'all 0.3s ease',
    transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
    position: 'relative',
  }}
>
      <div style={{ padding: '24px' }}>

{/* NOVO: Indicador visual de destaque */}
{isHighlighted && (
  <div style={{
    position: 'absolute',
    top: '8px',
    right: '8px',
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    zIndex: 10,
    animation: 'pulse 1s ease-in-out',
  }}>
    <span>✨</span>
    <span>Atualizado</span>
  </div>
)}

        {/* Header do Card */}
        <FlowCardHeader
          title={flow.title}
          publishedAt={flow.publishedAt}
          nodes={flow.nodes}
          isSubflow={isFlowSubflow}
        />
        
        {/* Estatísticas do Fluxo */}
        <FlowCardStats nodes={flow.nodes} edges={flow.edges} />

        {/* Status de Salvamento no Supabase */}
        <FlowCardSaveStatus saveResult={saveResult} />

        {/* Ações Principais */}
        <FlowCardActionButtons
          flow={flow}
          isSaving={isSaving}
          isCloning={isCloning}
          supabaseConnected={supabaseConnected}
          onView={onView}
          onEdit={onEdit}
          onShare={onShare}
          onSaveToSupabase={onSaveToSupabase}
          handleClone={() => handleClone(flow)}
        />

        {/* Menu de Exclusão */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <FlowCardDeleteMenu
            deleteMenuOpen={deleteMenuOpen}
            setDeleteMenuOpen={setDeleteMenuOpen}
            supabaseConnected={supabaseConnected}
            onDeleteLocal={onDeleteLocal}
            onDeleteSupabase={onDeleteSupabase}
            flowId={flow.id}
          />
        </div>

        {/* ID do fluxograma para referência */}
        <div style={{ 
          fontSize: '0.75rem', 
          color: '#9ca3af', 
          borderTop: '1px solid #e5e7eb', 
          paddingTop: '8px' 
        }}>
          ID: {flow.id}
        </div>
      </div>

{/* NOVO: Estilos CSS inline para animações */}
<style>{`
  @keyframes pulse {
    0%, 100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.8;
      transform: scale(1.05);
    }
  }
`}</style>


    </div>
  );
};

// Reexportar tipos para manter compatibilidade
export type { PublishedFlow, FlowCardProps } from "./FlowCardFiles/FlowCardTypes";

export default FlowCard;