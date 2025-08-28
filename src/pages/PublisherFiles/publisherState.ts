// PainelResumo/publisherState.ts - Gerenciamento de Estados do Publisher
import { useState } from 'react';
import type { PublishedFlow } from '../Publisher';
import type { PublishedDocument } from '../../types/publishedDocument';

export interface PublisherStateHook {
  // Estados para Supabase
  supabaseConnected: boolean | null;
  setSupabaseConnected: (connected: boolean | null) => void;
  showSupabasePanel: boolean;
  setShowSupabasePanel: (show: boolean) => void;
  loadingFromSupabase: boolean;
  setLoadingFromSupabase: (loading: boolean) => void;
  savingFlows: Set<string>;
  setSavingFlows: (flows: Set<string> | ((prev: Set<string>) => Set<string>)) => void;
  saveResults: Map<string, { success: boolean; message: string }>;
  setSaveResults: (results: Map<string, { success: boolean; message: string }> | ((prev: Map<string, { success: boolean; message: string }>) => Map<string, { success: boolean; message: string }>)) => void;

  // Estados para Modais
  viewingFlow: PublishedFlow | null;
  setViewingFlow: (flow: PublishedFlow | null) => void;
  shareModalFlow: PublishedFlow | null;
  setShareModalFlow: (flow: PublishedFlow | null) => void;
  
  // Estados para Modais de Documentos
  viewingDocument: PublishedDocument | null;
  setViewingDocument: (document: PublishedDocument | null) => void;
  shareModalDocument: PublishedDocument | null;
  setShareModalDocument: (document: PublishedDocument | null) => void;
}

export const usePublisherState = (): PublisherStateHook => {
  // Estados para Supabase
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [showSupabasePanel, setShowSupabasePanel] = useState(false);
  const [loadingFromSupabase, setLoadingFromSupabase] = useState(false);
  const [savingFlows, setSavingFlows] = useState<Set<string>>(new Set());
  const [saveResults, setSaveResults] = useState<Map<string, { success: boolean; message: string }>>(new Map());

  // Estados para Modais
  const [viewingFlow, setViewingFlow] = useState<PublishedFlow | null>(null);
  const [shareModalFlow, setShareModalFlow] = useState<PublishedFlow | null>(null);
  
  // Estados para Modais de Documentos
  const [viewingDocument, setViewingDocument] = useState<PublishedDocument | null>(null);
  const [shareModalDocument, setShareModalDocument] = useState<PublishedDocument | null>(null);

  return {
    supabaseConnected,
    setSupabaseConnected,
    showSupabasePanel,
    setShowSupabasePanel,
    loadingFromSupabase,
    setLoadingFromSupabase,
    savingFlows,
    setSavingFlows,
    saveResults,
    setSaveResults,
    viewingFlow,
    setViewingFlow,
    shareModalFlow,
    setShareModalFlow,
    viewingDocument,
    setViewingDocument,
    shareModalDocument,
    setShareModalDocument
  };
};