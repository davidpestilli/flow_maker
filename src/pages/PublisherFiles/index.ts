// PainelResumo/index.ts - Arquivo de exportação centralizada para o Publisher
// Este arquivo facilita os imports no arquivo orquestrador

// Exportar hook de estado
export { 
  usePublisherState, 
  type PublisherStateHook 
} from './publisherState';

// Exportar handlers do Supabase
export { 
  useSupabaseHandlers, 
  type SupabaseHandlersHook, 
  type SupabaseHandlersProps 
} from './supabaseHandlers';

// Exportar handlers de fluxos
export { 
  useFlowHandlers, 
  type FlowHandlersHook, 
  type FlowHandlersProps 
} from './flowHandlers';

// Exportar handlers de modais
export { 
  useModalHandlers, 
  type ModalHandlersHook, 
  type ModalHandlersProps 
} from './modalHandlers';