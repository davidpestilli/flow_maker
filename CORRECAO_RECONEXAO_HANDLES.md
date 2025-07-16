# Correção do Sistema de Reconexão de Conectores

## Problema Identificado

O sistema de reconexão de conectores estava limitado a reconectar sempre no mesmo ponto de conexão (handle) original, independente de onde o usuário clicasse no nó de destino. Isso impedia que o usuário escolhesse livremente qual ponto de conexão usar para a reconexão.

## Análise do Sistema Atual

O sistema possui duas implementações de reconexão:

1. **Sistema Simples** (`nodeInteractionHandlers.ts`): Lógica básica de reconexão com detecção de handles
2. **Sistema Avançado** (`DetachableConnectionsManager.ts`): Gerenciador mais complexo para conexões desacopláveis

### Problema Principal

A lógica de reconexão não estava capturando corretamente o handle específico onde o usuário clicava, sempre usando o handle original da conexão.

## Solução Implementada

### 1. Melhoria na Detecção de Handles

**Arquivo**: `src/pages/hooks/handlers/nodeInteractionHandlers.ts`

```typescript
// ANTES: Detecção limitada com threshold pequeno
const handleThreshold = 20; // pixels de tolerância
const handles = {
  top: { x: centerX, y: 0, id: 'top' },
  right: { x: rect.width, y: centerY, id: 'right' }, 
  bottom: { x: centerX, y: rect.height, id: 'bottom' },
  left: { x: 0, y: centerY, id: 'left' }
};

// DEPOIS: Detecção aprimorada com posicionamento baseado no CSS
const handleThreshold = 50; // Aumentado para melhor detecção
const handles = {
  top: { x: centerX, y: -30, id: 'top' },      // Handle posicionado acima do nó
  right: { x: rect.width + 30, y: centerY, id: 'right' }, // Handle posicionado à direita
  bottom: { x: centerX, y: rect.height + 30, id: 'bottom' }, // Handle posicionado abaixo
  left: { x: -30, y: centerY, id: 'left' }     // Handle posicionado à esquerda
};
```

### 2. Detecção por Região de Clique

Implementada lógica para detectar qual handle usar baseado na região do clique quando não há handle específico próximo:

```typescript
// Determinar handle baseado na região do clique no nó
const relativeX = (clickX - centerX) / centerX; // -1 a 1
const relativeY = (clickY - centerY) / centerY; // -1 a 1

// Determinar qual região teve o clique
const absX = Math.abs(relativeX);
const absY = Math.abs(relativeY);

if (absX > absY) {
  // Clique mais horizontal
  targetHandle = relativeX > 0 ? 'right' : 'left';
} else {
  // Clique mais vertical
  targetHandle = relativeY > 0 ? 'bottom' : 'top';
}
```

### 3. Validação de Handles

Adicionada validação para garantir que apenas handles válidos sejam usados:

```typescript
// Validar se o handle escolhido é válido para este tipo de nó
const validHandles = ['top', 'right', 'bottom', 'left'];
if (!validHandles.includes(targetHandle)) {
  console.warn(`⚠️ Handle inválido: ${targetHandle}, usando 'left' como padrão`);
  targetHandle = 'left'; // Fallback seguro
}
```

### 4. Melhorias no Sistema Avançado

**Arquivo**: `src/services/DetachableConnectionsManager.ts`

Adicionado suporte para reconexão com handle específico:

```typescript
/**
 * Inicia processo de reconexão com handle específico
 */
startReattachingWithHandle(edgeId: string, targetNodeId: string, targetHandle: string): boolean {
  const edge = this.detachableEdges.get(edgeId);
  if (!edge || edge.state !== ConnectionState.FLOATING) {
    return false;
  }
  
  // Validar se o handle é válido
  const validHandles = ['top', 'right', 'bottom', 'left'];
  if (!validHandles.includes(targetHandle)) {
    console.warn(`⚠️ Handle inválido: ${targetHandle}, usando 'left' como padrão`);
    targetHandle = 'left';
  }
  
  edge.state = ConnectionState.REATTACHING;
  edge.to = targetNodeId;
  edge.targetHandle = targetHandle; // Armazenar handle específico
  
  return true;
}
```

### 5. Atualização dos Tipos

**Arquivo**: `src/types/detachableConnections.ts`

Adicionados campos para handles na interface `DetachableEdge`:

```typescript
export interface DetachableEdge {
  id: string;
  from: string;
  to: string;
  state: ConnectionState;
  
  // Dados originais para restauração
  originalFrom?: string;
  originalTo?: string;
  
  // Handles de conexão - NOVO
  sourceHandle?: string;
  targetHandle?: string;
  
  // ... outros campos
}
```

### 6. Atualização dos Hooks

**Arquivo**: `src/hooks/useDetachableConnections.ts`

Adicionado método para reconexão com handle específico:

```typescript
interface UseDetachableConnectionsReturn {
  // ... outros métodos
  startReattaching: (edgeId: string, targetNodeId: string) => boolean;
  startReattachingWithHandle: (edgeId: string, targetNodeId: string, targetHandle: string) => boolean;
  // ... outros métodos
}
```

## Resultado da Correção

### Antes da Correção
- ❌ Reconexão sempre no mesmo handle original
- ❌ Não considerava onde o usuário clicava
- ❌ Sem flexibilidade na escolha do ponto de conexão

### Depois da Correção
- ✅ Reconexão em qualquer handle escolhido pelo usuário
- ✅ Detecção inteligente baseada na região do clique
- ✅ Validação robusta dos handles
- ✅ Fallback seguro em caso de erro
- ✅ Logs detalhados para debug

## Funcionamento

1. **Desacoplamento**: Usuário clica em uma conexão no modo desacoplável
2. **Drag**: A conexão fica "flutuante" seguindo o cursor
3. **Reconexão**: Usuário clica em qualquer ponto de um nó
4. **Detecção**: Sistema detecta o handle mais próximo ou determina pela região
5. **Validação**: Verifica se o handle é válido
6. **Conclusão**: Conexão é estabelecida no handle escolhido

## Logs de Debug

O sistema agora fornece logs detalhados:

```
🎯 Conectando no handle específico: right
🎯 Handle detectado pela região do clique: bottom (x: 0.23, y: 0.67)
✅ Reconectando edge: {
  from: "node-1",
  to: "node-2", 
  targetHandle: "bottom",
  edgeId: "edge-123",
  clickPosition: { x: 150, y: 200 },
  detectedHandle: "bottom",
  originalTargetHandle: "left"
}
```

## Compatibilidade

A correção mantém total compatibilidade com o sistema existente:
- Conexões antigas continuam funcionando
- API existente não foi alterada
- Novos recursos são opcionais
- Fallbacks garantem estabilidade

## Testes Recomendados

1. **Reconexão por handle específico**: Clicar próximo aos handles visuais
2. **Reconexão por região**: Clicar no centro/bordas dos nós
3. **Validação de handles**: Testar com handles inválidos
4. **Compatibilidade**: Verificar conexões existentes
5. **Performance**: Testar com muitas conexões

A correção foi implementada de forma conservadora, mantendo a funcionalidade existente enquanto adiciona a flexibilidade solicitada.
