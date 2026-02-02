# 🚀 Plano de Implementação: Migração do Sistema de Conexões

## Status: ⏸️ AGUARDANDO APROVAÇÃO

---

## 📋 CHECKLIST PRÉ-IMPLEMENTAÇÃO

### Antes de iniciar, confirmar:
- [ ] Branch criada: `feature/smart-edge-system`
- [ ] Backup do código atual feito
- [ ] Testes manuais do sistema atual documentados
- [ ] Ambiente de desenvolvimento limpo

---

## 🔄 ETAPA 1: Preparação (2-4 horas)

### 1.1 Criar estrutura de pastas
```bash
# Executar no terminal
mkdir -p src/utils/edge
```

### 1.2 Criar arquivo de tipos para edges
**Arquivo:** `src/types/smartEdge.ts`
```typescript
// Tipos para o novo sistema de edges
export interface SmartEdgeData {
  connectionSide?: 'side' | 'top' | 'bottom';
  isFocused?: boolean;
  onFocus?: (edgeId: string) => void;
  // Manter compatibilidade com sistema antigo
  label?: string;
  labelColor?: string;
  labelFontSize?: number;
  labelBold?: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
  // Backup de waypoints (migração)
  legacyWaypoints?: Array<{ x: number; y: number; id: string }>;
}

export interface ControlPoint {
  x: number;
  y: number;
}

export interface ControlPoints {
  p1: ControlPoint;
  p2: ControlPoint;
  p3: ControlPoint;
}

export interface HandlePositions {
  top: ControlPoint;
  right: ControlPoint;
  bottom: ControlPoint;
  left: ControlPoint;
}

export interface BlockedHandles {
  source: string[];
  target: string[];
}

export interface DragHandlesResult {
  sourceHandle: string;
  targetHandle: string;
  connectionSide: string;
  blockedSource: string[];
  blockedTarget: string[];
}
```

### 1.3 Criar configuração de feature toggle
**Arquivo:** `src/config/featureFlags.ts`
```typescript
export const FEATURE_FLAGS = {
  useSmartEdge: false, // Alternar para true para usar novo sistema
  showEdgeDebug: false, // Debug visual
};
```

---

## 🔧 ETAPA 2: Conversão de Utilitários (4-6 horas)

### 2.1 Criar pathCalculation.ts
**Arquivo:** `src/utils/edge/pathCalculation.ts`

```typescript
// Converter de pathCalculation.js para TypeScript
// Incluir tipagem completa
// Adicionar documentação JSDoc
```

### 2.2 Criar handleCalculation.ts
**Arquivo:** `src/utils/edge/handleCalculation.ts`

```typescript
// Converter de handleCalculation.js para TypeScript
// Incluir tipagem completa
// Exportar: calculateBlockedHandles, findClosestValidHandle, getHandlesFromDragDirection
```

### 2.3 Criar edgeCalculationUtils.ts
**Arquivo:** `src/utils/edge/edgeCalculationUtils.ts`

```typescript
// Converter de utils.js para TypeScript
// Exportar: buildPointsOnPolyline, polylineToPath, isVerticalHandle, 
//           getNodeCenter, getNodeHandlePositions, distance, CONFIG
```

### 2.4 Criar índice de exports
**Arquivo:** `src/utils/edge/index.ts`

```typescript
export * from './pathCalculation';
export * from './handleCalculation';
export * from './edgeCalculationUtils';
```

---

## 🎨 ETAPA 3: Criar SmartEdge (4-6 horas)

### 3.1 Componente SmartEdge
**Arquivo:** `src/components/edges/SmartEdge.tsx`

#### Estrutura do componente:
```typescript
interface SmartEdgeProps extends EdgeProps {
  data?: SmartEdgeData;
}

export const SmartEdge: React.FC<SmartEdgeProps> = ({
  id,
  sourceX, sourceY,
  targetX, targetY,
  source, target,
  sourceHandleId, targetHandleId,
  data = {},
  selected
}) => {
  // Estados de drag
  const [isDragging, setIsDragging] = useState(false);
  const [dragPoint, setDragPoint] = useState<'p1' | 'p2' | 'p3' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [previewHandles, setPreviewHandles] = useState({ source: null, target: null });
  const [blockedHandles, setBlockedHandles] = useState<BlockedHandles>({ source: [], target: [] });
  
  // ... implementação baseada no sandbox
};
```

### 3.2 Funcionalidades a implementar:
- [ ] Renderização do path
- [ ] 3 pontos de controle (p1, p2, p3)
- [ ] Drag para reconexão
- [ ] Preview de handles
- [ ] Indicadores visuais (bloqueado/válido)
- [ ] Sistema de labels (reutilizar DraggableStepEdge)
- [ ] Seta no destino
- [ ] Suporte a foco/seleção

### 3.3 Criar índice de edges
**Arquivo:** `src/components/edges/index.ts`

```typescript
export { DraggableStepEdge } from './DraggableStepEdge';
export { SmartEdge } from './SmartEdge';
export { ReconnectionEdge } from './ReconnectionEdge';
```

---

## 🔌 ETAPA 4: Integração (3-4 horas)

### 4.1 Modificar CustomNode.tsx

#### Antes (handles atuais):
```tsx
<Handle type="source" position={Position.Top} id="top" style={handleStyle} />
```

#### Depois (handles com feedback visual):
```tsx
// Adicionar função getHandleStyle
const getHandleStyle = (handleId: string) => {
  const isConnecting = !!connectionNodeId;
  const isTarget = connectionNodeId && connectionNodeId !== id;
  
  if (!isConnecting || !isTarget) return baseStyle;
  
  const blocked = calculateBlockedHandles(targetNode, sourceNode);
  return {
    ...baseStyle,
    background: blocked.includes(handleId) ? '#ef4444' : '#10b981',
    width: '12px',
    height: '12px'
  };
};

// Handles source (visíveis) e target (invisíveis) para cada posição
<Handle type="source" position={Position.Top} id="top" style={getHandleStyle('top')} />
<Handle type="target" position={Position.Top} id="top" style={hiddenStyle} />
// ... repete para right, bottom, left
```

### 4.2 Modificar reactFlowConfig.ts

```typescript
import { FEATURE_FLAGS } from './featureFlags';
import { DraggableStepEdge } from '../components/edges/DraggableStepEdge';
import { SmartEdge } from '../components/edges/SmartEdge';

export const edgeTypes = FEATURE_FLAGS.useSmartEdge
  ? { 
      smartEdge: SmartEdge,
      draggableStep: DraggableStepEdge // Manter para compatibilidade
    }
  : {
      draggableStep: DraggableStepEdge,
    };

export const defaultEdgeOptions = {
  type: FEATURE_FLAGS.useSmartEdge ? 'smartEdge' : 'draggableStep',
  // ... resto das configurações
};
```

### 4.3 Modificar edgeUtils.tsx

```typescript
import { FEATURE_FLAGS } from '../../config/featureFlags';
import { calculateBlockedHandles } from '../../utils/edge';

export const useEdgeUtils = (setEdges: any) => {
  const onConnect = useCallback((params: Edge | Connection) => {
    const newEdge: Edge = {
      // ...
      type: FEATURE_FLAGS.useSmartEdge ? 'smartEdge' : 'draggableStep',
      data: {
        connectionSide: 'side', // Novo campo
        // ... resto
      }
    };
    // ...
  }, [setEdges]);

  // Nova validação
  const isValidConnection = useCallback((connection: Connection) => {
    if (!FEATURE_FLAGS.useSmartEdge) return true;
    
    // Validar usando calculateBlockedHandles
    const sourceNode = getNode(connection.source);
    const targetNode = getNode(connection.target);
    const blocked = calculateBlockedHandles(targetNode, sourceNode);
    
    return !blocked.includes(connection.targetHandle);
  }, [getNode]);

  return { onConnect, isValidConnection };
};
```

---

## 🧪 ETAPA 5: Testes (4-6 horas)

### 5.1 Testes Manuais

#### Checklist de funcionalidades:
- [ ] Criar nova conexão arrastando entre nós
- [ ] Verificar handles bloqueados (cor vermelha)
- [ ] Verificar handles válidos (cor verde)
- [ ] Arrastar P1 para reconectar source
- [ ] Arrastar P2 para reconectar ambos
- [ ] Arrastar P3 para reconectar target
- [ ] Visualização do path durante drag
- [ ] Labels nas edges
- [ ] Seleção de edges
- [ ] Deletar edges
- [ ] Mover nós e verificar path

#### Testes de compatibilidade:
- [ ] Carregar fluxo existente do Supabase
- [ ] Salvar fluxo com novas edges
- [ ] Exportar PNG
- [ ] Exportar PDF
- [ ] Abrir no Publisher
- [ ] Abrir no Viewer

### 5.2 Script de Teste
**Arquivo:** `public/teste-smart-edge.js`

```javascript
// Testes automatizados para o novo sistema
const testSmartEdge = () => {
  console.log('=== TESTE SMART EDGE ===');
  
  // Verificar se o sistema está ativo
  const flag = window.__FEATURE_FLAGS?.useSmartEdge;
  console.log('Feature flag:', flag);
  
  // Verificar edgeTypes
  const edgeTypes = window.__EDGE_TYPES;
  console.log('Edge types:', Object.keys(edgeTypes));
  
  // ... mais testes
};

window.testSmartEdge = testSmartEdge;
```

---

## 📦 ETAPA 6: Migração de Dados (2 horas)

### 6.1 Script de migração
**Arquivo:** `src/utils/migrateEdges.ts`

```typescript
import type { Edge } from 'reactflow';

/**
 * Migra edges do formato antigo para o novo
 * Preserva waypoints como backup
 */
export function migrateEdgesToSmartFormat(edges: Edge[]): Edge[] {
  return edges.map(edge => {
    // Se já é smartEdge, não migrar
    if (edge.type === 'smartEdge') return edge;
    
    return {
      ...edge,
      type: 'smartEdge',
      data: {
        ...edge.data,
        connectionSide: 'side', // Default
        // Backup de waypoints
        legacyWaypoints: edge.data?.waypoints || [],
        // Manter outras propriedades
        label: edge.data?.label,
        labelColor: edge.data?.labelColor,
        labelFontSize: edge.data?.labelFontSize,
        labelBold: edge.data?.labelBold,
        labelItalic: edge.data?.labelItalic,
        labelUnderline: edge.data?.labelUnderline,
      }
    };
  });
}

/**
 * Reverte migração para formato antigo
 * Usado para rollback
 */
export function revertEdgesToDraggableFormat(edges: Edge[]): Edge[] {
  return edges.map(edge => {
    if (edge.type !== 'smartEdge') return edge;
    
    return {
      ...edge,
      type: 'draggableStep',
      data: {
        ...edge.data,
        waypoints: edge.data?.legacyWaypoints || [],
      }
    };
  });
}
```

### 6.2 Hook de migração automática
```typescript
// Em CriacaoCanvas.tsx ou hook separado
useEffect(() => {
  if (FEATURE_FLAGS.useSmartEdge && edges.some(e => e.type === 'draggableStep')) {
    console.log('Migrando edges para SmartEdge...');
    const migratedEdges = migrateEdgesToSmartFormat(edges);
    setEdges(migratedEdges);
  }
}, [FEATURE_FLAGS.useSmartEdge]);
```

---

## 🚀 ETAPA 7: Deploy (2-4 horas)

### 7.1 Passos para deploy seguro

1. **Merge para main com flag OFF**
   ```typescript
   // featureFlags.ts
   useSmartEdge: false
   ```

2. **Deploy para produção**

3. **Testar em produção com flag**
   - Adicionar query param: `?smartEdge=true`
   - Verificar console para erros

4. **Ativar para % de usuários**
   ```typescript
   useSmartEdge: Math.random() < 0.1 // 10% dos usuários
   ```

5. **Monitorar por 1 semana**

6. **Ativar para 100%**
   ```typescript
   useSmartEdge: true
   ```

7. **Após 2 semanas estável:**
   - Remover código legado (DraggableStepEdge)
   - Remover useDetachableConnections
   - Remover ReconnectionEdge (se não usado)
   - Limpar feature flags

---

## 📊 RESUMO DE ARQUIVOS

### Novos arquivos a criar:
```
src/
├── config/
│   └── featureFlags.ts
├── types/
│   └── smartEdge.ts
├── utils/
│   ├── edge/
│   │   ├── index.ts
│   │   ├── pathCalculation.ts
│   │   ├── handleCalculation.ts
│   │   └── edgeCalculationUtils.ts
│   └── migrateEdges.ts
├── components/
│   └── edges/
│       ├── index.ts
│       └── SmartEdge.tsx
└── public/
    └── teste-smart-edge.js
```

### Arquivos a modificar:
```
src/
├── config/
│   └── reactFlowConfig.ts
├── components/
│   └── CustomNode.tsx
├── pages/
│   └── utils/
│       └── edgeUtils.tsx
└── styles/
    └── index.css
```

### Arquivos a remover (após estabilização):
```
src/
├── hooks/
│   └── useDetachableConnections.ts
├── services/
│   └── DetachableConnectionsManager.ts
└── pages/
    └── components/
        └── DetachableConnectionsOverlay.tsx
```

---

## ⏰ CRONOGRAMA SUGERIDO

| Dia | Etapas | Horas |
|-----|--------|-------|
| 1 | Etapa 1 + 2.1-2.2 | 4-6h |
| 2 | Etapa 2.3-2.4 + 3.1 | 4-6h |
| 3 | Etapa 3.2-3.3 + 4.1 | 4-6h |
| 4 | Etapa 4.2-4.3 + 5.1 | 4-6h |
| 5 | Etapa 5.2 + 6 | 3-4h |
| 6 | Etapa 7 + Ajustes | 3-4h |

**Total: ~6 dias úteis**

---

## ✅ CRITÉRIOS DE SUCESSO

- [ ] Novas conexões funcionam corretamente
- [ ] Conexões existentes carregam sem erros
- [ ] Reconexão via pontos de controle funciona
- [ ] Handles mostram feedback visual correto
- [ ] Export/Import funciona
- [ ] Publisher/Viewer funcionam
- [ ] Performance igual ou melhor
- [ ] Zero regressões reportadas após 1 semana

---

*Plano criado em: 01/02/2026*
*Próximo passo: Aguardar aprovação para criar branch e iniciar Etapa 1*
