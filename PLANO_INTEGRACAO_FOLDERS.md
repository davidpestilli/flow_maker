# 🗂️ Plano de Integração: Sistema de Folders com Supabase

## 📋 **Passo a Passo da Integração**

### **ETAPA 1: Verificar Estrutura Atual** ✅
Execute no SQL Editor do Supabase:
```sql
-- Arquivo: supabase_structure_check.sql
```
**Objetivo:** Entender como está organizada a tabela de flows atual.

### **ETAPA 2: Criar Estrutura de Folders** 🏗️
Execute no SQL Editor do Supabase:
```sql
-- Arquivo: supabase_folders_creation.sql
```
**Resultado:** 
- ✅ Tabela `folders` criada
- ✅ Coluna `folder_id` adicionada à tabela de flows
- ✅ Índices e triggers configurados
- ✅ Proteções contra loops infinitos

### **ETAPA 3: Atualizar Service Layer** 🔧
Modificar `src/services/flowService.ts` para incluir operações de folders.

### **ETAPA 4: Sincronização Bidirecional** 🔄
Implementar sync entre localStorage e Supabase para folders.

### **ETAPA 5: Migração de Dados** 📦
Migrar dados existentes do localStorage para Supabase.

---

## 🏗️ **Estrutura de Tabelas Criadas**

### **folders**
```sql
- id (UUID, PK)
- name (VARCHAR(255))
- parent_id (UUID, FK -> folders.id)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### **flows** (modificação)
```sql
+ folder_id (UUID, FK -> folders.id, NULL allowed)
```

---

## 🔧 **Funcionalidades Implementadas**

### **Proteções de Integridade:**
- ✅ **Anti-loop infinito** - Previne referências circulares
- ✅ **Profundidade máxima** - Limita hierarquia a 10 níveis
- ✅ **Validação de nome** - 1-255 caracteres
- ✅ **Cascade delete** - Remove subpastas quando pai é deletado
- ✅ **SET NULL** - Remove referência quando pasta é deletada

### **Performance:**
- ✅ **Índices otimizados** em parent_id, name, created_at
- ✅ **View materializada** para consulta de hierarquia
- ✅ **Triggers automáticos** para updated_at

### **Queries Prontas:**
- ✅ **50+ queries úteis** para administração
- ✅ **Consultas de diagnóstico** para debug
- ✅ **Scripts de backup/restore** para manutenção

---

## 🎯 **Próximos Passos**

### **1. Execute a verificação de estrutura:**
```bash
# Copie e execute: supabase_structure_check.sql
```

### **2. Me envie o resultado para:**
- Confirmar nome da tabela de flows
- Verificar campos existentes
- Ajustar scripts se necessário

### **3. Executar criação das tabelas:**
```bash
# Copie e execute: supabase_folders_creation.sql
```

### **4. Atualizar código TypeScript:**
- Modificar `flowService.ts`
- Adicionar métodos de folder
- Implementar sincronização

---

## 📚 **Arquivos Criados**

| Arquivo | Descrição |
|---------|-----------|
| `supabase_structure_check.sql` | Verificar estrutura atual |
| `supabase_folders_creation.sql` | Criar sistema completo |
| `supabase_folders_queries.sql` | 50+ queries úteis |

---

## ⚠️ **Importantes**

### **Antes de Executar:**
1. 🔒 **Faça backup** do Supabase atual
2. 🧪 **Teste em desenvolvimento** primeiro
3. 📋 **Execute verificação** de estrutura antes

### **Após Execução:**
1. ✅ **Verifique criação** das tabelas
2. 🔍 **Teste queries** de exemplo
3. 📊 **Monitore performance** dos índices

---

**🚀 Execute primeiro o `supabase_structure_check.sql` e me envie o resultado!**
