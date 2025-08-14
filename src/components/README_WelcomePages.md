# Welcome Pages - Flow Creator

## Páginas de Entrada Disponíveis

### 1. `SimpleLoginPage.tsx` (ATUAL)
- **Uso**: Tela de login simples e direta
- **Recursos**: 
  - Apenas campos usuário (email) e senha
  - Sem opção de cadastro
  - Design minimalista e focado
  - Ideal para uso interno/corporativo

### 2. `WelcomePageFull.tsx` (GUARDADA PARA FUTURO)
- **Uso**: Tela de boas-vindas completa e profissional
- **Recursos**:
  - Design elaborado com gradientes
  - Seção de features e benefícios
  - Opções de login E cadastro
  - Call-to-actions atraentes
  - Demo/screenshot placeholder
  - Ideal para produto público

## Como Alternar

Para usar a tela completa futuramente:

1. Em `App.tsx`, trocar:
   ```tsx
   import { SimpleLoginPage } from './components/SimpleLoginPage';
   ```
   por:
   ```tsx
   import { WelcomePageFull } from './components/WelcomePageFull';
   ```

2. E trocar:
   ```tsx
   return <SimpleLoginPage />;
   ```
   por:
   ```tsx
   return <WelcomePageFull />;
   ```

Ambas as páginas estão funcionais e prontas para uso!