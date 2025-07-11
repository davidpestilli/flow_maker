// ContainerStyleConstants.tsx - Constantes e configurações para estilos de container

// Cores predefinidas
export const colorPalette = [
  '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
  '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#000000',
  '#fef2f2', '#fee2e2', '#fecaca', '#f87171', '#ef4444', '#dc2626',
  '#b91c1c', '#991b1b', '#7f1d1d', '#fef3c7', '#fde68a', '#fcd34d',
  '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f', '#ecfdf5',
  '#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#059669',
  '#047857', '#065f46', '#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd',
  '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#f3e8ff',
  '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7c3aed',
  '#6d28d9', '#5b21b6'
];

// Opções de estilo de borda
export const borderStyles = [
  { value: 'solid', label: 'Sólida', preview: '━━━━━' },
  { value: 'dashed', label: 'Tracejada', preview: '┅┅┅┅┅' },
  { value: 'dotted', label: 'Pontilhada', preview: '․․․․․' }
];

// Presets de dimensões
export const dimensionPresets = [
  { label: 'Pequeno', width: 400, height: 300 },
  { label: 'Médio', width: 800, height: 600 },
  { label: 'Grande', width: 1200, height: 800 },
  { label: 'Extra Grande', width: 1600, height: 1000 },
  { label: 'Paisagem', width: 1400, height: 700 },
  { label: 'Retrato', width: 700, height: 1400 }
];

// Estados iniciais das seções expandidas
export const initialExpandedSections = {
  general: true,
  title: false,
  border: false,
  dimensions: false
};