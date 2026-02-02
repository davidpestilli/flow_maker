# 📊 Estudo de Viabilidade: Migração do Sistema de Conexões

## 🎯 Objetivo
Análise profunda sobre a substituição do sistema de conexões atual do flow_maker pelo sistema implementado em `sandbox-edge-v2`.

---

## 📁 1. ANÁLISE DOS SISTEMAS

### 1.1 Sistema Atual (flow_maker)

#### Componentes Principais:
| Arquivo | Função |
|---------|--------|
| `src/components/edges/DraggableStepEdge.tsx` | Edge com **waypoints** arrastáveis |
| `src/components/edges/ReconnectionEdge.tsx` | Edge com gradiente de duas cores |
| `src/config/reactFlowConfig.ts` | Configuração de tipos de edges |
| `src/pages/utils/edgeUtils.tsx` | Utilitários de conexão (`onConnect`, `isValidConnection`) |
| `src/hooks/useDetachableConnections.ts` | Sistema de conexões desacopláveis |
| `src/utils/edgeNormalization.ts` | Normalização de edges para visualização |

#### Funcionalidades Atuais:
1. **Waypoints (DraggableStepEdge)**:
   - Pontos intermediários arrastáveis na linha
   - Clique na edge = cria novo waypoint
   - Duplo clique no waypoint = remove
   - Path dinâmico com linhas retas

2. **Detachable Connections**:
   - Sistema complexo de reconexão
   - Desacoplamento de edges
   - Validação de conexões
   - Manager de estado centralizado

3. **Handles**:
   - 4 handles por nó (top, right, bottom, left)
   - Todos do tipo `source` (conexão livre)
   - Sem validação visual durante conexão

#### Estrutura do CustomNode (Handles):
```tsx
<Handle type="source" position={Position.Top} id="top" />
<Handle type="source" position={Position.Right} id="right" />
<Handle type="source" position={Position.Bottom} id="bottom" />
<Handle type="source" position={Position.Left} id="left" />
```

---

### 1.2 Sistema Novo (sandbox-edge-v2)

#### Componentes Principais:
| Arquivo | Função |
|---------|--------|
| `utils.js` | Funções utilitárias (polyline, distância, etc.) |
| `pathCalculation.js` | Cálculo inteligente de rotas |
| `handleCalculation.js` | Bloqueio de handles por posição |
| `index.html` | Edge customizada com 3 pontos de controle |

#### Funcionalidades Novas:
1. **3 Pontos de Controle Arrastáveis**:
   - **P1 (25%)**: Reconecta handle de origem
   - **P2 (50%)**: Reconecta AMBOS handles (baseado na direção do arraste)
   - **P3 (75%)**: Reconecta handle de destino

2. **Roteamento Inteligente**:
   - Caminhos ortogonais automáticos
   - Evita linhas "por trás" dos nós
   - 6 tipos de roteamento por combinação de handles:
     - Verticais no mesmo lado (U-shape)
     - Verticais opostos (step)
     - Laterais no mesmo lado (L-shape)
     - Laterais opostos (step)
     - Misto: vertical + lateral
     - Misto: lateral + vertical

3. **Handles Bloqueados**:
   - Validação automática por posição relativa dos nós
   - Feedback visual (verde = válido, vermelho = bloqueado)
   - Evita conexões "estranhas"

4. **Alinhamento Automático**:
   - Detecta nós levemente desalinhados (< 30px)
   - Alinha automaticamente para conexões retas

#### Estrutura do CustomNode (Handles):
```tsx
// Source visível + Target invisível para cada posição
<Handle type="source" position={Position.Top} id="top" style={getStyle('top')} />
<Handle type="target" position={Position.Top} id="top" style={hiddenStyle} />
// ... repete para right, bottom, left
```

---

## ✅ 2. É POSSÍVEL FAZER A TROCA?

### **RESPOSTA: SIM, é possível.**

#### Razões:
1. **Mesma base tecnológica**: Ambos usam ReactFlow 11.x
2. **Estrutura de handles compatível**: 4 handles em ambos os sistemas
3. **Dados de edge compatíveis**: `sourceHandle`, `targetHandle` já existem
4. **Componentes isolados**: A edge é um componente independente

#### Desafios:
1. **Sistema de waypoints**: O sistema novo NÃO tem waypoints, apenas reconexão de handles
2. **Detachable connections**: Complexidade do sistema atual vs simplicidade do novo
3. **Labels nas edges**: Precisará adaptar o sistema de labels

---

## 🔧 3. O QUE PRECISARÁ SER TROCADO?

### 3.1 Componentes que PRECISAM ser alterados:

| Componente | Tipo de Alteração | Complexidade |
|------------|------------------|--------------|
| `DraggableStepEdge.tsx` | **Substituição completa** | Alta |
| `CustomNode.tsx` | Modificação dos handles | Média |
| `reactFlowConfig.ts` | Atualização do edgeTypes | Baixa |
| `edgeUtils.tsx` | Adaptar `onConnect` e validação | Média |
| `index.css` | Adicionar estilos dos handles | Baixa |

### 3.2 Componentes que podem ser REMOVIDOS (se não usar waypoints):

| Componente | Motivo |
|------------|--------|
| `useDetachableConnections.ts` | Substituído pelo sistema do sandbox |
| `DetachableConnectionsManager.ts` | Não necessário |
| `DetachableConnectionsOverlay.tsx` | Substituído |
| `ReconnectionEdge.tsx` | Opcional (se não usar gradiente) |

### 3.3 Novos arquivos a CRIAR:

| Arquivo | Baseado em | Função |
|---------|-----------|--------|
| `src/components/edges/SmartEdge.tsx` | index.html | Nova edge com 3 pontos |
| `src/utils/pathCalculation.ts` | pathCalculation.js | Cálculo de rotas |
| `src/utils/handleCalculation.ts` | handleCalculation.js | Bloqueio de handles |
| `src/utils/edgeUtils.ts` | utils.js | Utilitários |

### 3.4 Código que NÃO precisa ser alterado:

- ✅ Sistema de nós (exceto handles no CustomNode)
- ✅ Sistema de persistência (Supabase)
- ✅ Sistema de folders
- ✅ Sistema de export/import
- ✅ Publisher/Viewer (apenas garantir compatibilidade)
- ✅ Sistema de templates

---

## 🛤️ 4. CAMINHO PARA IMPLEMENTAÇÃO SEGURA

### Fase 1: Preparação (Não destrutiva)
```
1.1 Criar branch: feature/new-edge-system
1.2 Criar novos arquivos em paralelo (sem substituir os atuais)
1.3 Criar flag de feature toggle para alternar sistemas
```

### Fase 2: Conversão do Código
```
2.1 Converter pathCalculation.js → pathCalculation.ts
2.2 Converter handleCalculation.js → handleCalculation.ts
2.3 Converter utils.js → edgeCalculationUtils.ts
2.4 Criar SmartEdge.tsx baseado no sandbox
```

### Fase 3: Adaptação
```
3.1 Adaptar SmartEdge para usar os tipos TypeScript existentes
3.2 Integrar sistema de labels do DraggableStepEdge
3.3 Adaptar cores e estilos para match com tema atual
3.4 Implementar compatibilidade com edges existentes
```

### Fase 4: Integração
```
4.1 Modificar CustomNode.tsx para novos handles
4.2 Atualizar reactFlowConfig.ts com novo edgeType
4.3 Atualizar edgeUtils.tsx com nova validação
4.4 Criar migração para edges existentes
```

### Fase 5: Testes
```
5.1 Testar criação de novas conexões
5.2 Testar reconexão via pontos de controle
5.3 Testar com edges salvas no Supabase
5.4 Testar export/import PNG/PDF
5.5 Testar no Publisher/Viewer
```

### Fase 6: Deploy
```
6.1 Merge para main com feature toggle OFF
6.2 Testar em produção com toggle
6.3 Ativar toggle gradualmente
6.4 Remover código legado após estabilização
```

---

## 📋 5. PLANO DETALHADO DE IMPLEMENTAÇÃO

### Passo 1: Criar estrutura de arquivos
```
src/
├── components/
│   └── edges/
│       ├── DraggableStepEdge.tsx  (manter temporariamente)
│       ├── SmartEdge.tsx          ← NOVO
│       └── index.ts               ← NOVO (exports)
├── utils/
│   ├── edge/                      ← NOVA PASTA
│   │   ├── pathCalculation.ts
│   │   ├── handleCalculation.ts
│   │   └── edgeUtils.ts
│   └── edgeNormalization.ts       (adaptar)
└── config/
    └── reactFlowConfig.ts         (modificar)
```

### Passo 2: SmartEdge.tsx - Estrutura
```tsx
// Componente principal com:
// - 3 pontos de controle (p1, p2, p3)
// - Suporte a drag & drop para reconexão
// - Visualização de handles válidos/bloqueados
// - Sistema de labels (reutilizar do atual)
// - Compatibilidade com data existente
```

### Passo 3: Adaptar CustomNode.tsx
```tsx
// Adicionar handles invisíveis para target
// Implementar getStyle() para feedback visual
// Usar calculateBlockedHandles durante conexão
```

### Passo 4: Migração de dados
```typescript
// Converter edges existentes:
// - Manter source, target, sourceHandle, targetHandle
// - Converter waypoints → data.legacyWaypoints (backup)
// - Adicionar data.connectionSide
```

### Passo 5: Feature Toggle
```typescript
// Em reactFlowConfig.ts:
const FEATURE_FLAGS = {
  useSmartEdge: false // Alternar entre sistemas
};

export const edgeTypes = FEATURE_FLAGS.useSmartEdge
  ? { default: SmartEdge }
  : { draggableStep: DraggableStepEdge };
```

---

## ⚠️ 6. RISCOS E MITIGAÇÕES

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| Perda de waypoints | Alto | Backup em `data.legacyWaypoints` |
| Incompatibilidade com edges salvas | Alto | Script de migração + validação |
| Quebra no Publisher/Viewer | Médio | Testes específicos antes do merge |
| Performance com muitas edges | Médio | Benchmark antes/depois |
| UX diferente confunde usuários | Baixo | Documentação + tooltip explicativo |

---

## 📊 7. COMPARATIVO FINAL

| Aspecto | Sistema Atual | Sistema Novo |
|---------|--------------|--------------|
| **Waypoints** | ✅ Suporte completo | ❌ Não tem |
| **Reconexão handles** | ⚠️ Complexo (detachable) | ✅ Simples (3 pontos) |
| **Roteamento** | ⚠️ Básico (smoothstep) | ✅ Inteligente (6 tipos) |
| **Validação visual** | ❌ Não tem | ✅ Handles coloridos |
| **Alinhamento auto** | ❌ Não tem | ✅ Detecção + correção |
| **Linhas de código** | ~600 (edge + hooks) | ~400 (edge + utils) |
| **Manutenibilidade** | ⚠️ Complexa | ✅ Modular |

---

## 🎯 8. RECOMENDAÇÃO

### **Abordagem recomendada: Migração Híbrida**

1. **Implementar o novo sistema como opção adicional**
2. **Manter waypoints como feature opcional** (pode ser re-implementado no novo sistema se necessário)
3. **Usar feature toggle para rollback seguro**
4. **Migrar gradualmente por tipo de fluxo**

### Ordem de prioridade:
1. ✅ Converter utilitários (pathCalculation, handleCalculation)
2. ✅ Criar SmartEdge.tsx
3. ✅ Adaptar CustomNode.tsx
4. ✅ Testar exaustivamente
5. ✅ Migrar edges existentes
6. ✅ Remover código legado

---

## 📅 Estimativa de Tempo

| Fase | Duração Estimada |
|------|------------------|
| Preparação | 2-4 horas |
| Conversão de código | 4-6 horas |
| Adaptação | 4-6 horas |
| Integração | 3-4 horas |
| Testes | 4-6 horas |
| Deploy e ajustes | 2-4 horas |
| **TOTAL** | **19-30 horas** |

---

*Documento criado em: 01/02/2026*
*Status: AGUARDANDO APROVAÇÃO PARA EXECUÇÃO*
