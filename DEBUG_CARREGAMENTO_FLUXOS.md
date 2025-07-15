# 🐛 Debug: Problema de Carregamento de Fluxos no Editor

## 📋 Problema Reportado
Ao clicar num card para editar um flow, o flow selecionado não é carregado no ambiente do creator.

## 🔍 Logs Observados
```
🚀 Inicializando aplicação com sistema de folders...
App.tsx:58 ⚠️ Supabase não conectado - funcionando offline
App.tsx:43 ✅ Aplicação inicializada com sucesso!
📝 Publisher: Solicitando edição do fluxo: flow-1752159929586-clone
Publisher.tsx:137 ⚡ Chamando onEditFlow...
```

## 🕵️ Investigação Inicial
1. ✅ O evento de clique está funcionando
2. ✅ A função `onEditFlow` está sendo chamada 
3. ❓ O fluxo não está aparecendo no canvas do Creator

## 🔧 Logs de Debug Adicionados

### 1. `useAppState.ts` - `handleEditFlow`
- Log de início da edição
- Verificação se o fluxo é encontrado
- Log dos dados do fluxo (nodes/edges)
- Log ao definir `pendingFlowData`
- Log ao navegar para Creator

### 2. `useAppState.ts` - `setLoadCanvasDataFunc`
- Log quando a função é registrada
- Verificação se há dados pendentes
- Log ao carregar dados imediatamente

### 3. `useAppState.ts` - useEffect `pendingFlowData`
- Monitor de mudanças no `pendingFlowData`
- Verificação da disponibilidade da função de carregamento
- Log ao executar carregamento via useEffect

### 4. `canvasUtils.tsx` - `loadCanvasData`
- Log ao receber dados para carregamento
- Validação de dados de entrada
- Log durante processamento
- Log de sucesso no carregamento
- Forçar re-render após delay

## 🎯 Hipóteses
1. **Timing Issue**: A função `loadCanvasDataFunc` pode não estar registrada quando o `pendingFlowData` é definido
2. **Data Processing**: Os dados podem estar sendo perdidos durante o processamento
3. **Component Lifecycle**: Problema na sequência de montagem dos componentes
4. **State Management**: Race condition entre estados

## 🧪 Próximos Passos
1. Testar com os logs e observar o fluxo completo
2. Verificar se todos os logs aparecem na sequência esperada
3. Identificar onde exatamente o processo falha
4. Aplicar correção específica baseada nos findings

---
**Status:** 🔄 Em investigação
**Data:** ${new Date().toLocaleDateString('pt-BR')}
