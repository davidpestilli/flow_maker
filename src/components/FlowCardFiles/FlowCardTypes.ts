// PainelResumo/FlowCardTypes.ts - Tipos e interfaces do FlowCard
import type { Node, Edge } from "reactflow";

export interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
  folderId?: string | null; // 🆕 Suporte para folders
}

export interface FlowCardProps {
  flow: PublishedFlow;
  isSaving: boolean;
  saveResult?: { success: boolean; message: string };
  supabaseConnected: boolean | null;
  onView: (flow: PublishedFlow) => void;
  onEdit: (flowId: string) => void;
  onClone: (flow: PublishedFlow) => void;
  onShare: (flow: PublishedFlow) => void;
  onSaveToSupabase: (flow: PublishedFlow) => void;
  onDeleteLocal: (flowId: string) => void;
  onDeleteSupabase: (flowId: string) => void;
  allFlows: PublishedFlow[];
isHighlighted?: boolean; // NOVA propriedade para destacar o fluxo


}