# Sandbox Edge V2 - Documentação

## 📁 Estrutura de Arquivos

```
sandbox-edge-v2/
├── index.html          # Aplicação principal (refatorada)
├── styles.css          # Estilos CSS separados
├── utils.js            # Funções utilitárias (módulo ES6)
├── pathCalculation.js  # Lógica de cálculo de paths
├── handleCalculation.js # Lógica de handles bloqueados
├── tests.html          # Suite de testes
├── demo-align.html     # Demo do alinhamento automático
└── README.md           # Esta documentação
```

## 🎯 Visão Geral

Este sandbox demonstra uma implementação avançada de edges (conexões) customizadas usando ReactFlow. As principais funcionalidades são:

### Características Principais

1. **3 Pontos de Controle Arrastáveis**
   - **P1 (25%)**: Reconecta o handle de origem
   - **P2 (50%)**: Reconecta ambos os handles baseado na direção do arraste
   - **P3 (75%)**: Reconecta o handle de destino

2. **Roteamento Inteligente**
   - Caminhos ortogonais (apenas linhas horizontais e verticais)
   - Evita que linhas passem "por trás" dos nós
   - Suporta todas as combinações de handles (top, right, bottom, left)

3. **Validação de Conexões**
   - Handles são bloqueados automaticamente baseado na posição dos nós
   - Feedback visual durante a criação de conexões
   - Cores indicam handles válidos (verde) e bloqueados (vermelho)

## 🔧 Funções Principais

### Utilitários (`utils.js`)

| Função | Descrição |
|--------|-----------|
| `buildPointsOnPolyline(polyline, ratios)` | Calcula pontos em posições relativas ao longo de uma polyline |
| `polylineToPath(polyline)` | Converte array de pontos em path SVG |
| `isVerticalHandle(handleId)` | Verifica se handle é vertical (top/bottom) |
| `getNodeCenter(node)` | Retorna coordenadas do centro do nó |
| `getNodeHandlePositions(node)` | Retorna posições de todos os 4 handles |
| `distance(x1, y1, x2, y2)` | Calcula distância euclidiana |

### Cálculo de Paths (`pathCalculation.js`)

| Função | Descrição |
|--------|-----------|
| `calculateEdgePath(params)` | Função principal de roteamento |
| `buildVerticalSameSidePath(...)` | Path para handles top-top ou bottom-bottom |
| `buildVerticalOppositePath(...)` | Path para top+bottom |
| `buildMixedPath(...)` | Path para combinações mistas |
| `buildLateralSameSidePath(...)` | Path para left-left ou right-right |
| `buildLateralOppositePath(...)` | Path para left+right |

### Cálculo de Handles (`handleCalculation.js`)

| Função | Descrição |
|--------|-----------|
| `calculateBlockedHandles(node, otherNode)` | Determina handles que não podem ser usados |
| `findClosestValidHandle(node, otherNode, cursorPos)` | Encontra handle válido mais próximo |
| `getHandlesFromDragDirection(dx, dy, threshold)` | Determina handles baseado no arraste |

## 🎨 Tipos de Conexão

### 1. Laterais Opostas (left → right)
```
[Nó A] ────┬────────────┬──── [Nó B]
           │            │
           └────────────┘
```

### 2. Verticais Iguais (top → top)
```
     ┌──────────────────┐
     │                  │
[Nó A]                [Nó B]
```

### 3. Laterais Iguais (right → right)
```
[Nó A] ────┐
           │
           │
           │
[Nó B] ────┘
```

## 🧪 Executando Testes

1. Abra `tests.html` no navegador
2. Clique em "▶️ Executar Todos os Testes"
3. Verifique o resumo de testes passados/falhos

### Cobertura de Testes

- ✅ `isVertical` - 4 testes
- ✅ `polylineToPath` - 4 testes
- ✅ `buildPointsOnPolyline` - 2 testes
- ✅ `getHandlePositions` - 2 testes
- ✅ `calculateBlockedHandles` - 4 testes
- ✅ `getHandlesFromDrag` - 7 testes

## 📐 Constantes de Configuração

```javascript
CONFIG = {
    DRAG_THRESHOLD: 50,      // Distância mínima para detectar arraste
    LINE_OFFSET: 60,         // Offset para linhas horizontais/verticais
    DEFAULT_NODE_SIZE: 150,  // Tamanho padrão dos nós
    COLORS: {
        PRIMARY: '#4ecdc4',      // Cor principal (teal)
        DRAG_ACTIVE: '#ff4757',  // Durante arraste
        SUCCESS: '#10b981',      // Handle válido
        BLOCKED: '#ef4444',      // Handle bloqueado
        SOURCE: '#9b59b6',       // Marcador de origem
        TARGET: '#2ecc71',       // Marcador de destino
        CONTROL_POINT: '#3498db' // Pontos de controle
    }
}
```

## 🚀 Como Usar

1. **Criar Conexão**: Arraste de um handle de um nó para outro
2. **Reconectar**: Arraste os pontos azuis (P1/P3) para mudar handles
3. **Mudar Tipo**: Arraste o ponto vermelho central (P2) em uma direção
4. **Adicionar Nós**: Clique em "➕ Adicionar Nó"
5. **Alinhar Conexões**: Clique em "🔧 Alinhar Conexões" para corrigir desalinhamentos
6. **Resetar**: Clique em "🔄 Limpar Conexões"

## 🔧 Alinhamento Automático de Conexões

O sistema detecta e corrige automaticamente conexões que deveriam ser perfeitamente retas mas estão levemente desalinhadas.

### Como Funciona

1. **Detecção**: Identifica nós conectados que estão "quase" alinhados (diferença < 30px)
2. **Validação**: Verifica se é realmente um desalinhamento e não um step intencional
3. **Correção**: Alinha o nó de destino com o nó de origem

### Critérios de Detecção

| Tipo de Conexão | Condição | Ação |
|----------------|----------|------|
| **Lateral** (left-right) | ΔY < 30px e ΔX > 100px | Alinha Y do target com Y do source |
| **Vertical** (top-bottom) | ΔX < 30px e ΔY > 100px | Alinha X do target com X do source |

### Exemplo

```
ANTES:                    DEPOIS:
A ──────── B             A ──────── B
   (15px)                   (alinhado)
```

**Demo**: Abra `demo-align.html` para ver uma demonstração interativa.

## 📝 Notas da Refatoração

### Melhorias Realizadas

1. **Código Simplificado**: Redução de ~1900 para ~750 linhas
2. **Eliminação de Redundância**: Funções duplicadas unificadas
3. **Comentários**: Todas as funções documentadas
4. **Modularização**: Lógica separada em arquivos distintos
5. **Testes**: Suite completa de testes unitários

### Funções Removidas/Consolidadas

- `handleP1PointerDown`, `handleP3PointerDown`, `handleCenterPointerDown` → `startDrag`
- Código duplicado de `findClosestHandle` em move/up → `findClosestValidHandle`
- Lógica repetida de path → funções específicas por tipo

## 🔗 Dependências

- React 18
- ReactFlow 11.11.4
- Babel Standalone (para JSX no browser)
