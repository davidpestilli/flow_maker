// ContainerContentTab.tsx - Tab para edição de conteúdo de containers de lista
import React, { useState } from 'react';
import type { ContainerData, ListItem } from '../types/containers';
import { ContainerUtils } from '../types/containers';

interface ContainerContentTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerContentTab: React.FC<ContainerContentTabProps> = ({
  containerData,
  onUpdate
}) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');

  // Verificar se é um container de lista
  if (containerData.type !== 'listContainer') {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-4xl mb-4">📝</div>
        <div className="text-sm">
          Esta aba está disponível apenas para containers de <strong>Lista</strong>.
        </div>
        <div className="text-xs mt-2 text-gray-400">
          Outros tipos de containers não possuem conteúdo editável específico.
        </div>
      </div>
    );
  }

  const listItems = containerData.listItems || [];

  // Tipos de bullet disponíveis
  const bulletTypes = [
    { value: 'dot', label: 'Ponto', preview: '•', description: 'Bullet tradicional' },
    { value: 'dash', label: 'Traço', preview: '–', description: 'Traço horizontal' },
    { value: 'number', label: 'Número', preview: '1.', description: 'Numeração sequencial' },
    { value: 'arrow', label: 'Seta', preview: '→', description: 'Seta indicativa' }
  ];

  // Adicionar novo item
  const addItem = () => {
    if (!newItemText.trim()) return;

    const newItem: ListItem = {
      id: ContainerUtils.generateId(),
      text: newItemText.trim(),
      completed: false,
      bulletStyle: containerData.listBulletStyle || 'dot'
    };

    const updatedItems = [...listItems, newItem];
    onUpdate({ listItems: updatedItems });
    setNewItemText('');
  };

  // Atualizar item
  const updateItem = (itemId: string, updates: Partial<ListItem>) => {
    const updatedItems = listItems.map(item =>
      item.id === itemId ? { ...item, ...updates } : item
    );
    onUpdate({ listItems: updatedItems });
  };

  // Remover item
  const removeItem = (itemId: string) => {
    const updatedItems = listItems.filter(item => item.id !== itemId);
    onUpdate({ listItems: updatedItems });
    
    if (editingItemId === itemId) {
      setEditingItemId(null);
    }
  };

  // Reordenar itens
  const moveItem = (fromIndex: number, toIndex: number) => {
    const items = [...listItems];
    const [movedItem] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, movedItem);
    onUpdate({ listItems: items });
  };

  // Alterar estilo global de bullet
  const changeBulletStyle = (bulletStyle: 'dot' | 'dash' | 'number' | 'arrow') => {
    onUpdate({ 
      listBulletStyle: bulletStyle,
      listItems: listItems.map(item => ({ ...item, bulletStyle }))
    });
  };

  // Duplicar item
  const duplicateItem = (item: ListItem) => {
    const duplicatedItem: ListItem = {
      ...item,
      id: ContainerUtils.generateId(),
      text: `${item.text} (cópia)`,
      completed: false
    };
    
    const itemIndex = listItems.findIndex(i => i.id === item.id);
    const updatedItems = [...listItems];
    updatedItems.splice(itemIndex + 1, 0, duplicatedItem);
    onUpdate({ listItems: updatedItems });
  };

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-4">
        📝 Conteúdo da Lista
      </div>

      {/* Configurações Globais */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          ⚙️ Configurações Globais
        </h3>

        {/* Estilo de Bullet Global */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Estilo de Bullet Padrão
          </label>
          <div className="grid grid-cols-2 gap-3">
            {bulletTypes.map((bullet) => (
              <button
                key={bullet.value}
                onClick={() => changeBulletStyle(bullet.value as any)}
                className={`p-3 text-left border-2 rounded-lg transition-all ${
                  containerData.listBulletStyle === bullet.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg font-mono w-6 text-center">
                    {bullet.value === 'number' ? '1.' : bullet.preview}
                  </span>
                  <div>
                    <div className="text-sm font-medium">{bullet.label}</div>
                    <div className="text-xs text-gray-500">{bullet.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Adicionar Novo Item */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          ➕ Adicionar Item
        </h3>
        
        <div className="flex space-x-2">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                addItem();
              }
            }}
            placeholder="Digite o texto do novo item..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addItem}
            disabled={!newItemText.trim()}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              newItemText.trim()
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Lista de Itens */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">
            📋 Itens da Lista ({listItems.length})
          </h3>
          
          {listItems.length > 0 && (
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  const updatedItems = listItems.map(item => ({ ...item, completed: false }));
                  onUpdate({ listItems: updatedItems });
                }}
                className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors"
              >
                Desmarcar Todos
              </button>
              <button
                onClick={() => {
                  const updatedItems = listItems.map(item => ({ ...item, completed: true }));
                  onUpdate({ listItems: updatedItems });
                }}
                className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
              >
                Marcar Todos
              </button>
            </div>
          )}
        </div>

        {listItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-2xl mb-2">📄</div>
            <div className="text-sm">Nenhum item na lista</div>
            <div className="text-xs mt-1">Adicione itens usando o formulário acima</div>
          </div>
        ) : (
          <div className="space-y-2">
            {listItems.map((item, index) => (
              <div
                key={item.id}
                className={`border rounded-lg p-3 transition-all ${
                  item.completed
                    ? 'bg-green-50 border-green-200'
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={item.completed || false}
                    onChange={(e) => updateItem(item.id, { completed: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />

                  {/* Bullet Style */}
                  <span className="w-6 text-center font-mono text-gray-600">
                    {item.bulletStyle === 'number' ? `${index + 1}.` : 
                     item.bulletStyle === 'dot' ? '•' :
                     item.bulletStyle === 'dash' ? '–' : '→'}
                  </span>

                  {/* Texto do Item */}
                  <div className="flex-1">
                    {editingItemId === item.id ? (
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => updateItem(item.id, { text: e.target.value })}
                        onBlur={() => setEditingItemId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setEditingItemId(null);
                          } else if (e.key === 'Escape') {
                            setEditingItemId(null);
                          }
                        }}
                        className="w-full px-2 py-1 border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                    ) : (
                      <span
                        onClick={() => setEditingItemId(item.id)}
                        className={`cursor-text hover:bg-gray-100 px-2 py-1 rounded ${
                          item.completed ? 'line-through text-gray-500' : 'text-gray-800'
                        }`}
                      >
                        {item.text}
                      </span>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="flex items-center space-x-1">
                    {/* Reordenação */}
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => {
                          if (index > 0) moveItem(index, index - 1);
                        }}
                        disabled={index === 0}
                        className={`text-xs px-1 py-0.5 rounded ${
                          index === 0 
                            ? 'text-gray-300 cursor-not-allowed' 
                            : 'text-gray-600 hover:bg-gray-200'
                        }`}
                        title="Mover para cima"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => {
                          if (index < listItems.length - 1) moveItem(index, index + 1);
                        }}
                        disabled={index === listItems.length - 1}
                        className={`text-xs px-1 py-0.5 rounded ${
                          index === listItems.length - 1 
                            ? 'text-gray-300 cursor-not-allowed' 
                            : 'text-gray-600 hover:bg-gray-200'
                        }`}
                        title="Mover para baixo"
                      >
                        ↓
                      </button>
                    </div>

                    {/* Duplicar */}
                    <button
                      onClick={() => duplicateItem(item)}
                      className="text-blue-500 hover:bg-blue-100 rounded px-2 py-1 text-xs"
                      title="Duplicar item"
                    >
                      📄
                    </button>

                    {/* Remover */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:bg-red-100 rounded px-2 py-1 text-xs"
                      title="Remover item"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Configurações do Item */}
                <div className="mt-2 ml-9">
                  <label className="text-xs text-gray-600">Estilo de bullet para este item:</label>
                  <div className="flex space-x-2 mt-1">
                    {bulletTypes.map((bullet) => (
                      <button
                        key={bullet.value}
                        onClick={() => updateItem(item.id, { bulletStyle: bullet.value as any })}
                        className={`px-2 py-1 text-xs rounded border ${
                          item.bulletStyle === bullet.value
                            ? 'border-blue-500 bg-blue-100 text-blue-700'
                            : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                        }`}
                        title={bullet.description}
                      >
                        {bullet.value === 'number' ? `${index + 1}.` : bullet.preview}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Templates de Lista */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          📋 Templates de Lista
        </h3>
        
        <div className="grid grid-cols-1 gap-3">
          {/* Template de Checklist */}
          <button
            onClick={() => {
              const checklistItems: ListItem[] = [
                { id: ContainerUtils.generateId(), text: 'Revisar documentação', completed: false, bulletStyle: 'dot' },
                { id: ContainerUtils.generateId(), text: 'Implementar funcionalidade', completed: false, bulletStyle: 'dot' },
                { id: ContainerUtils.generateId(), text: 'Testes unitários', completed: false, bulletStyle: 'dot' },
                { id: ContainerUtils.generateId(), text: 'Deploy em produção', completed: false, bulletStyle: 'dot' }
              ];
              onUpdate({ listItems: checklistItems, listBulletStyle: 'dot' });
            }}
            className="p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-sm font-medium text-gray-800">✅ Checklist de Projeto</div>
            <div className="text-xs text-gray-500 mt-1">
              Lista de tarefas típicas de um projeto
            </div>
          </button>

          {/* Template de Processo */}
          <button
            onClick={() => {
              const processItems: ListItem[] = [
                { id: ContainerUtils.generateId(), text: 'Análise dos requisitos', completed: false, bulletStyle: 'number' },
                { id: ContainerUtils.generateId(), text: 'Planejamento da solução', completed: false, bulletStyle: 'number' },
                { id: ContainerUtils.generateId(), text: 'Desenvolvimento', completed: false, bulletStyle: 'number' },
                { id: ContainerUtils.generateId(), text: 'Validação e testes', completed: false, bulletStyle: 'number' },
                { id: ContainerUtils.generateId(), text: 'Entrega final', completed: false, bulletStyle: 'number' }
              ];
              onUpdate({ listItems: processItems, listBulletStyle: 'number' });
            }}
            className="p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-sm font-medium text-gray-800">🔢 Processo Sequencial</div>
            <div className="text-xs text-gray-500 mt-1">
              Etapas numeradas de um processo
            </div>
          </button>

          {/* Template de Lista de Compras */}
          <button
            onClick={() => {
              const shoppingItems: ListItem[] = [
                { id: ContainerUtils.generateId(), text: 'Pão e leite', completed: false, bulletStyle: 'dash' },
                { id: ContainerUtils.generateId(), text: 'Frutas e verduras', completed: false, bulletStyle: 'dash' },
                { id: ContainerUtils.generateId(), text: 'Produtos de limpeza', completed: false, bulletStyle: 'dash' },
                { id: ContainerUtils.generateId(), text: 'Carne e frango', completed: false, bulletStyle: 'dash' }
              ];
              onUpdate({ listItems: shoppingItems, listBulletStyle: 'dash' });
            }}
            className="p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="text-sm font-medium text-gray-800">🛒 Lista de Compras</div>
            <div className="text-xs text-gray-500 mt-1">
              Exemplo de lista de compras
            </div>
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">
          📊 Estatísticas da Lista
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Total de itens:</span>
            <span className="ml-2 font-medium">{listItems.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Itens concluídos:</span>
            <span className="ml-2 font-medium text-green-600">
              {listItems.filter(item => item.completed).length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Itens pendentes:</span>
            <span className="ml-2 font-medium text-orange-600">
              {listItems.filter(item => !item.completed).length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Progresso:</span>
            <span className="ml-2 font-medium text-blue-600">
              {listItems.length > 0 
                ? Math.round((listItems.filter(item => item.completed).length / listItems.length) * 100)
                : 0}%
            </span>
          </div>
        </div>
        
        {/* Barra de Progresso */}
        {listItems.length > 0 && (
          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${(listItems.filter(item => item.completed).length / listItems.length) * 100}%` 
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Dicas */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">💡 Dicas de Uso</h4>
        <div className="text-xs text-blue-700 space-y-1">
          <div>• Clique no texto de um item para editá-lo</div>
          <div>• Use Enter para adicionar novos itens rapidamente</div>
          <div>• Marque itens como concluídos usando os checkboxes</div>
          <div>• Reordene itens usando os botões ↑ ↓</div>
          <div>• Templates substituem toda a lista atual</div>
          <div>• Cada item pode ter seu próprio estilo de bullet</div>
        </div>
      </div>
    </div>
  );
};