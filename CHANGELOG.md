# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [2.0.0] - 2026-02-02

### 🚀 BREAKING CHANGES

#### Removido Sistema Legado DraggableStepEdge

O sistema legado de conexões com waypoints foi **completamente removido**. Todas as conexões agora usam exclusivamente o **SmartEdge** com 3 pontos de controle.

**Motivação**: Após mover o ponto de controle P2, as conexões revertiam ao estilo legado, causando inconsistência visual e comportamental.

### Removed (Removido)

- ❌ **Feature Flag `FEATURE_FLAGS.useSmartEdge`** - Sistema não é mais opcional
- ❌ **Tipo de edge `draggableStep`** - Removido dos seletores de tipo
- ❌ **Lógica condicional baseada em feature flags** - Simplificado em 6 arquivos
- ❌ **Seção "Controles de Arraste"** no EdgeEditingSection
- ❌ **Waypoints system** - Substituído por 3 pontos de controle fixos

### Changed (Modificado)

#### `src/config/reactFlowConfig.ts`
- Removido import de `DraggableStepEdge`
- Removido objeto `FEATURE_FLAGS`
- Simplificado `edgeTypes` para apenas SmartEdge
- `defaultEdgeType` agora sempre retorna `'smartEdge'`

#### `src/pages/utils/edgeUtils.tsx`
- Removido import de `FEATURE_FLAGS`
- Validação de handles bloqueados sempre ativa (sem condicional)
- Função `isValidConnection` sempre verifica handles vermelhos

#### `src/pages/utils/canvasUtils.tsx`
- Ao carregar fluxos salvos, força `type: 'smartEdge'` em todas edges
- Removido lógica `shouldBeDraggable` e verificação de `canBeDragged`

#### `src/components/CustomNode.tsx`
- Removido import de `FEATURE_FLAGS`
- Handles invisíveis sempre presentes (para conexões bidirecionais)
- Validação de cores (verde/vermelho) sempre ativa durante conexão
- Função `getHandleStyle` sempre aplica cores de validação

#### `src/components/sidebar/EdgeEditingSection.tsx`
- Removido opção `<option value="draggableStep">`
- Adicionado opção `<option value="smartEdge">🎯 SmartEdge (3 pontos)</option>`
- Removido lógica de inicialização de waypoints
- Removido seção completa de "Controles de Arraste"
- Removido descrição "Linha arrastável com curvas suaves"

#### `src/components/PainelResumo/edgeSections.tsx`
- Substituído `draggableStep` por `smartEdge` nas opções do select

### Fixed (Corrigido)

- ✅ **Edges não revertem mais ao estilo legado** após mover P2
- ✅ **Tipo de conexão sempre consistente** - impossível alternar tipos acidentalmente
- ✅ **Validação de handles sempre funcionando** - handles verdes/vermelhos sem depender de flag
- ✅ **Foco persistente** após arrastar pontos de controle

### Improved (Melhorias)

- 📈 **Performance**: Menos verificações condicionais em runtime
- 🧹 **Código mais limpo**: Removido ~150 linhas de lógica condicional
- 🎯 **Consistência**: Um único sistema de edges, sem alternância
- 🔒 **Confiabilidade**: Zero possibilidade de conflitos entre sistemas

---

## [1.5.0] - 2026-02-01

### Added (Adicionado)

#### Sistema SmartEdge com 3 Pontos de Controle
- ✨ **SmartEdge Component** (`src/components/edges/SmartEdge.tsx`)
  - 3 pontos de controle arrastáveis (P1, P2, P3)
  - 6 tipos de roteamento automático (side, top, bottom, topToSide, bottomToSide, direct)
  - Validação visual de handles (verde/vermelho)
  - Área clicável invisível com `strokeWidth={20}`

#### Utilitários de Edge
- 📐 **Path Calculation** (`src/utils/edge/pathCalculation.ts`)
  - Cálculo de polylines entre pontos de controle
  - Construção de pontos ao longo do caminho
  
- 🎯 **Handle Calculation** (`src/utils/edge/handleCalculation.ts`)
  - Cálculo de handles bloqueados baseado em geometria
  - Detecção de direção de arraste

- 🛠️ **Edge Utils** (`src/utils/edge/edgeUtils.ts`)
  - Utilitários compartilhados entre componentes

#### Sistema de Foco Centralizado
- 🎨 **Focus Management** (`src/pages/components/CriacaoCanvas.tsx`)
  - State `focusedEdgeId` para rastreamento central
  - Função `handleEdgeFocus` para controle de foco
  - Mapeamento `edgesWithFocus` com propriedades `isFocused` e `onFocus`

#### Funcionalidades de UI
- 🖱️ **Click para Adicionar Shapes** (`src/components/sidebar/ShapesSection.tsx`)
  - Substituído drag & drop por onClick
  - Shapes adicionados no centro do viewport
  
- 🧹 **Botão Limpar Conexões** (`src/pages/components/InstructionsPanel.tsx`)
  - Remove todas edges com confirmação
  
- 🔄 **Botão Alinhar Conexões** (`src/pages/components/InstructionsPanel.tsx`)
  - Calcula automaticamente melhor alinhamento para todas edges

### Fixed (Corrigido)

- ✅ **Handles vermelhos bloqueiam conexões** via `isValidConnection`
- ✅ **Tecla Delete remove edge focada** via `handleDelete`
- ✅ **Edge preserva tipo `smartEdge`** após mover P1/P2/P3
- ✅ **Edge mantém foco após arraste** com `setTimeout(() => onFocus(id), 0)`
- ✅ **Área clicável otimizada** para facilitar seleção de edges

### Technical Details

#### Feature Flag System (Descontinuado em v2.0.0)
- Permitia alternar entre DraggableStepEdge e SmartEdge
- `FEATURE_FLAGS.useSmartEdge` controlava sistema ativo

#### Edge Focus System
```typescript
const [focusedEdgeId, setFocusedEdgeId] = useState<string | null>(null);
const handleEdgeFocus = useCallback((edgeId: string) => setFocusedEdgeId(edgeId), []);
const edgesWithFocus = edges.map(e => ({
  ...e,
  data: {
    ...e.data,
    isFocused: e.id === focusedEdgeId,
    onFocus: handleEdgeFocus
  }
}));
```

#### SmartEdge Path Structure
- **Invisible Clickable Path**: `strokeWidth={20}`, `pointerEvents='all'`
- **Visible Path**: `strokeWidth={2-3}`, `pointerEvents='none'`
- **Control Points**: Aparecem quando `isFocused || selected`

---

## [1.0.0] - Data Anterior

### Sistema Original
- Sistema de conexões com DraggableStepEdge
- Waypoints arrastáveis para personalização de paths
- Feature flags para experimentação

---

## Notas de Migração

### v1.5.0 → v2.0.0

**Fluxos Salvos**: Fluxos antigos com edges do tipo `draggableStep` serão automaticamente convertidos para `smartEdge` ao carregar.

**Código Customizado**: Se você tem código que verifica `FEATURE_FLAGS.useSmartEdge`, remova essas verificações. O SmartEdge agora é permanente.

**UI**: A opção "SmoothStep Arrastável" foi substituída por "SmartEdge (3 pontos)" nos seletores.

---

## Links e Documentação

- 📋 [Sistema SmartEdge Ativo](./SISTEMA_SMARTEDGE_ATIVO.md) - Documentação completa do sistema atual
- 🗑️ [Sistema Legado Removido](./SISTEMA_LEGADO_REMOVIDO.md) - Detalhes da remoção do DraggableStepEdge
- 📖 [Estudo de Migração](./ESTUDO_MIGRACAO_SISTEMA_CONEXOES.md) - Planejamento original
- 🎯 [Plano de Implementação](./PLANO_IMPLEMENTACAO_SMART_EDGE.md) - Roadmap técnico

---

## Próximas Versões

### Planejado para v2.1.0
- [ ] Sistema de labels nas edges
- [ ] Cores customizadas por edge
- [ ] Snap to grid para pontos de controle
- [ ] Undo/Redo para movimentação de pontos

### Considerações Futuras
- [ ] Animação de transição ao mudar roteamento
- [ ] Múltiplos pontos de controle (4+)
- [ ] Presets de roteamento salvos
- [ ] Export/Import de configurações de edge
