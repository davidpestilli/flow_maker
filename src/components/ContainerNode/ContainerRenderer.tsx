// ContainerNode/ContainerRenderer.tsx - Orquestrador dos renderizadores de container
import { 
  renderSimpleContainer 
} from './RenderContainer/SimpleContainerRenderer';
import { 
  renderHorizontalPool, 
  renderVerticalPool 
} from './RenderContainer/PoolContainerRenderer';
import { 
  renderListContainer 
} from './RenderContainer/ListContainerRenderer';

// Exportar objeto com todos os renderizadores (mantém compatibilidade total)
export const ContainerRenderer = {
  renderSimpleContainer,
  renderHorizontalPool,
  renderVerticalPool,
  renderListContainer,
};