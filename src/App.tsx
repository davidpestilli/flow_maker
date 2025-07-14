// App.tsx - Orquestrador Principal
// Este arquivo apenas importa e reexporta os módulos fragmentados
// mantendo a mesma interface externa para compatibilidade total

// Importações dos módulos refatorados
import { AppStateModule } from './AppTsx/appStateModule';
import { AppHandlersModule } from './AppTsx/appHandlersModule';
import { AppEffectsModule } from './AppTsx/appEffectsModule';
import { AppRenderModule } from './AppTsx/appRenderModule';

// Tipos necessários (mantidos aqui para compatibilidade)
import type { Node, Edge } from "reactflow";

// Componente principal que orquestra todos os módulos
const App = () => {
  // Importar todo o estado da aplicação
  const appState = AppStateModule();
  
  // Importar todos os handlers
  const appHandlers = AppHandlersModule(appState);
  
  // Importar todos os efeitos
  AppEffectsModule(appState, appHandlers);
  
  // Renderizar a aplicação
  return AppRenderModule(appState, appHandlers);
};

export default App;