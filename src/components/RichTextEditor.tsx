// components/RichTextEditor.tsx
import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Link, Palette, Type, Undo2, Redo2, Eye, EyeOff
} from 'lucide-react';
import { isHtmlEmpty, normalizeEmptyHtml } from '../utils/htmlUtils';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

interface FormatButton {
  command: string;
  icon: React.ReactNode;
  title: string;
  value?: string;
}

const FONT_FAMILIES = [
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Times New Roman', value: 'Times New Roman, serif' },
  { name: 'Courier New', value: 'Courier New, monospace' },
  { name: 'Verdana', value: 'Verdana, sans-serif' },
  { name: 'Comic Sans MS', value: 'Comic Sans MS, cursive' },
];

const FONT_SIZES = [
  { name: 'Pequeno', value: '12px' },
  { name: 'Normal', value: '14px' },
  { name: 'Médio', value: '16px' },
  { name: 'Grande', value: '18px' },
  { name: 'Extra Grande', value: '24px' },
];

const HEADING_STYLES = [
  { name: 'Parágrafo', value: 'p' },
  { name: 'Título 1', value: 'h1' },
  { name: 'Título 2', value: 'h2' },
  { name: 'Título 3', value: 'h3' },
];

const TEXT_COLORS = [
  '#000000', '#333333', '#666666', '#999999',
  '#FF0000', '#00FF00', '#0000FF', '#FFFF00',
  '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  '#008000', '#800000', '#008080', '#000080'
];

const BACKGROUND_COLORS = [
  'transparent', '#FFFFFF', '#F0F0F0', '#E0E0E0',
  '#FFE4E1', '#E1FFE1', '#E1E1FF', '#FFFFE1',
  '#FFE1FF', '#E1FFFF', '#FFE1B5', '#E1B5FF'
];

export const RichTextEditor = ({ value, onChange, placeholder, className = '' }: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);

  // Carregar conteúdo inicial de forma mais robusta
  useEffect(() => {
    if (editorRef.current && value) {
      editorRef.current.innerHTML = value;
    }
  }, []);

  // Configurar editor sempre que montar
  useEffect(() => {
    if (editorRef.current) {
      const editor = editorRef.current;
      
      // Forçar propriedades LTR
      editor.style.direction = 'ltr';
      editor.style.textAlign = 'left';
      editor.style.unicodeBidi = 'bidi-override';
      editor.setAttribute('dir', 'ltr');
      
      // Se não há conteúdo, adicionar parágrafo inicial
      if (!editor.innerHTML || editor.innerHTML === '<br>' || editor.innerHTML === '') {
        editor.innerHTML = '<p><br></p>';
      }
      
      // Observer para garantir que novos elementos sejam LTR
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach((node) => {
              if (node.nodeType === 1) { // Element node
                const element = node as HTMLElement;
                element.style.direction = 'ltr';
                element.style.unicodeBidi = 'bidi-override';
              }
            });
          }
        });
      });
      
      observer.observe(editor, { childList: true, subtree: true });
      
      return () => observer.disconnect();
    }
  }, []);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      const editor = editorRef.current;
      
      // Forçar LTR em todo o editor
      editor.style.direction = 'ltr';
      editor.style.textAlign = 'left';
      editor.style.unicodeBidi = 'bidi-override';
      
      // Corrigir elementos internos mantendo listas
      const allElements = editor.querySelectorAll('*:not(ul):not(ol):not(li)');
      allElements.forEach((element) => {
        const el = element as HTMLElement;
        el.style.direction = 'ltr';
        el.style.unicodeBidi = 'bidi-override';
      });
      
      // Configurar listas especificamente
      const lists = editor.querySelectorAll('ul, ol');
      lists.forEach((list) => {
        const listEl = list as HTMLElement;
        listEl.style.direction = 'ltr';
        listEl.style.textAlign = 'left';
        listEl.style.paddingLeft = '2rem';
        listEl.style.margin = '1em 0';
        listEl.style.display = 'block';
        
        if (list.tagName === 'UL') {
          listEl.style.listStyleType = 'disc';
        } else {
          listEl.style.listStyleType = 'decimal';
        }
      });
      
      // Configurar items de lista
      const listItems = editor.querySelectorAll('li');
      listItems.forEach((item) => {
        const itemEl = item as HTMLElement;
        itemEl.style.direction = 'ltr';
        itemEl.style.display = 'list-item';
        itemEl.style.margin = '0.25em 0';
        itemEl.style.padding = '0';
      });
      
      const htmlContent = editor.innerHTML;
      
      // Verificar se o conteúdo está realmente vazio usando função utilitária
      if (isHtmlEmpty(htmlContent)) {
        editor.innerHTML = '<p style="direction: ltr; unicode-bidi: bidi-override;"><br></p>';
        onChange(''); // Salvar string vazia em vez de HTML vazio
      } else {
        onChange(normalizeEmptyHtml(htmlContent));
      }
    }
  }, [onChange]);

  const executeCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    
    // Garantir direção LTR após comando
    if (editorRef.current) {
      editorRef.current.style.direction = 'ltr';
      editorRef.current.style.textAlign = 'left';
      
      // Após comandos de lista, garantir que estejam estilizadas corretamente
      if (command === 'insertUnorderedList' || command === 'insertOrderedList') {
        setTimeout(() => {
          if (editorRef.current) {
            const lists = editorRef.current.querySelectorAll('ul, ol');
            lists.forEach((list) => {
              const listEl = list as HTMLElement;
              listEl.style.direction = 'ltr';
              listEl.style.textAlign = 'left';
              listEl.style.paddingLeft = '2rem';
              listEl.style.margin = '1em 0';
              listEl.style.display = 'block';
              
              if (list.tagName === 'UL') {
                listEl.style.listStyleType = 'disc';
                listEl.style.listStylePosition = 'outside';
              } else {
                listEl.style.listStyleType = 'decimal';
                listEl.style.listStylePosition = 'outside';
              }
            });
            
            const listItems = editorRef.current.querySelectorAll('li');
            listItems.forEach((item) => {
              const itemEl = item as HTMLElement;
              itemEl.style.direction = 'ltr';
              itemEl.style.display = 'list-item';
              itemEl.style.margin = '0.25em 0';
              itemEl.style.padding = '0';
              itemEl.style.textAlign = 'left';
            });
          }
        }, 10);
      }
      
      editorRef.current.focus();
    }
    
    handleInput();
  }, [handleInput]);

  const isCommandActive = useCallback((command: string): boolean => {
    return document.queryCommandState(command);
  }, []);

  const formatButtons: FormatButton[] = [
    { command: 'bold', icon: <Bold size={16} />, title: 'Negrito (Ctrl+B)' },
    { command: 'italic', icon: <Italic size={16} />, title: 'Itálico (Ctrl+I)' },
    { command: 'underline', icon: <Underline size={16} />, title: 'Sublinhado (Ctrl+U)' },
    { command: 'strikeThrough', icon: <Strikethrough size={16} />, title: 'Riscado' },
  ];

  const alignButtons: FormatButton[] = [
    { command: 'justifyLeft', icon: <AlignLeft size={16} />, title: 'Alinhar à esquerda' },
    { command: 'justifyCenter', icon: <AlignCenter size={16} />, title: 'Centralizar' },
    { command: 'justifyRight', icon: <AlignRight size={16} />, title: 'Alinhar à direita' },
  ];

  const listButtons: FormatButton[] = [
    { command: 'insertUnorderedList', icon: <List size={16} />, title: 'Lista com marcadores' },
    { command: 'insertOrderedList', icon: <ListOrdered size={16} />, title: 'Lista numerada' },
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Forçar LTR sempre que uma tecla for pressionada
    if (editorRef.current) {
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.style.direction = 'ltr';
          editorRef.current.style.textAlign = 'left';
          editorRef.current.style.unicodeBidi = 'bidi-override';
        }
      }, 0);
    }

    // Atalhos de teclado
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          executeCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          executeCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          executeCommand('underline');
          break;
        case 'z':
          e.preventDefault();
          if (e.shiftKey) {
            executeCommand('redo');
          } else {
            executeCommand('undo');
          }
          break;
        case 'y':
          e.preventDefault();
          executeCommand('redo');
          break;
      }
    }
    
    // Tratamento especial para Enter
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Verificar se estamos dentro de uma lista
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const currentElement = range.startContainer.nodeType === 3 
          ? range.startContainer.parentElement 
          : range.startContainer as Element;
        
        // Encontrar o item de lista pai
        const listItem = currentElement?.closest('li');
        const list = listItem?.parentElement;
        
        if (listItem && list) {
          // Se o item da lista está vazio, sair da lista
          if (listItem.textContent?.trim() === '') {
            // Posição onde inserir o parágrafo
            const parent = list.parentNode;
            
            // Remover item vazio
            listItem.remove();
            
            // Se a lista ficou vazia, removê-la também
            if (list.children.length === 0) {
              if (parent) {
                // Criar parágrafo após a lista
                const newParagraph = document.createElement('p');
                newParagraph.style.direction = 'ltr';
                newParagraph.style.unicodeBidi = 'bidi-override';
                newParagraph.innerHTML = '<br>';
                
                // Inserir após a lista
                parent.insertBefore(newParagraph, list.nextSibling);
                
                // Remover lista vazia
                list.remove();
                
                // Posicionar cursor no parágrafo
                const newRange = document.createRange();
                const newSelection = window.getSelection();
                newRange.setStart(newParagraph, 0);
                newRange.collapse(true);
                newSelection?.removeAllRanges();
                newSelection?.addRange(newRange);
              }
            } else {
              // Criar parágrafo após a lista
              const newParagraph = document.createElement('p');
              newParagraph.style.direction = 'ltr';
              newParagraph.style.unicodeBidi = 'bidi-override';
              newParagraph.innerHTML = '<br>';
              
              if (parent) {
                parent.insertBefore(newParagraph, list.nextSibling);
                
                // Posicionar cursor no parágrafo
                const newRange = document.createRange();
                const newSelection = window.getSelection();
                newRange.setStart(newParagraph, 0);
                newRange.collapse(true);
                newSelection?.removeAllRanges();
                newSelection?.addRange(newRange);
              }
            }
            
            // Atualizar conteúdo
            setTimeout(() => handleInput(), 0);
          } else {
            // Criar novo item de lista
            const newItem = document.createElement('li');
            newItem.style.direction = 'ltr';
            newItem.style.display = 'list-item';
            newItem.style.margin = '0.25em 0';
            newItem.style.padding = '0';
            newItem.style.textAlign = 'left';
            newItem.innerHTML = '<br>';
            
            // Inserir após o item atual
            if (listItem.nextSibling) {
              list.insertBefore(newItem, listItem.nextSibling);
            } else {
              list.appendChild(newItem);
            }
            
            // Posicionar cursor no novo item
            const newRange = document.createRange();
            const newSelection = window.getSelection();
            newRange.setStart(newItem, 0);
            newRange.collapse(true);
            newSelection?.removeAllRanges();
            newSelection?.addRange(newRange);
          }
          
          // Reconfigurar estilos da lista e atualizar conteúdo
          setTimeout(() => {
            if (editorRef.current) {
              const lists = editorRef.current.querySelectorAll('ul, ol');
              lists.forEach((listEl) => {
                const list = listEl as HTMLElement;
                list.style.direction = 'ltr';
                list.style.textAlign = 'left';
                list.style.paddingLeft = '2.5rem';
                list.style.margin = '1em 0';
                list.style.display = 'block';
                
                if (list.tagName === 'UL') {
                  list.style.listStyleType = 'disc';
                  list.style.listStylePosition = 'outside';
                } else {
                  list.style.listStyleType = 'decimal';
                  list.style.listStylePosition = 'outside';
                }
              });
              
              // Atualizar conteúdo
              handleInput();
            }
          }, 0);
          
          return;
        }
      }
      
      // Se não estamos em uma lista, criar parágrafo normal
      document.execCommand('insertHTML', false, '<p style="direction: ltr; unicode-bidi: bidi-override;"><br></p>');
      return;
    }
    
    // Tratamento para Tab em listas (criar sublista)
    if (e.key === 'Tab') {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const currentElement = range.startContainer.nodeType === 3 
          ? range.startContainer.parentElement 
          : range.startContainer as Element;
        
        const listItem = currentElement?.closest('li');
        
        if (listItem) {
          e.preventDefault();
          
          if (e.shiftKey) {
            // Shift+Tab: Diminuir indentação (outdent)
            const parentList = listItem.parentElement;
            const grandParentItem = parentList?.parentElement?.closest('li');
            
            if (grandParentItem && grandParentItem.parentElement) {
              // Move o item para o nível superior
              const grandParentList = grandParentItem.parentElement;
              const index = Array.from(grandParentList.children).indexOf(grandParentItem);
              
              // Inserir após o item pai
              grandParentList.insertBefore(listItem, grandParentList.children[index + 1] || null);
              
              // Se a lista pai ficou vazia, removê-la
              if (parentList && parentList.children.length === 0) {
                parentList.remove();
              }
            }
          } else {
            // Tab: Aumentar indentação (indent)
            const prevItem = listItem.previousElementSibling as HTMLLIElement;
            
            if (prevItem) {
              // Procurar sublista existente no item anterior
              let subList = prevItem.querySelector('ul, ol');
              
              if (!subList) {
                // Criar nova sublista
                const parentList = listItem.parentElement;
                const isOrdered = parentList?.tagName === 'OL';
                
                subList = document.createElement(isOrdered ? 'ol' : 'ul');
                subList.style.direction = 'ltr';
                subList.style.textAlign = 'left';
                subList.style.paddingLeft = '1.5rem';
                subList.style.margin = '0.25em 0';
                subList.style.display = 'block';
                
                if (isOrdered) {
                  subList.style.listStyleType = 'lower-alpha';
                } else {
                  subList.style.listStyleType = 'circle';
                }
                
                prevItem.appendChild(subList);
              }
              
              // Mover item atual para a sublista
              subList.appendChild(listItem);
            }
          }
          
          // Reconfigurar estilos das listas
          setTimeout(() => {
            if (editorRef.current) {
              const lists = editorRef.current.querySelectorAll('ul, ol');
              lists.forEach((listEl) => {
                const list = listEl as HTMLElement;
                list.style.direction = 'ltr';
                list.style.textAlign = 'left';
                
                const level = getListLevel(list);
                if (level === 1) {
                  list.style.paddingLeft = '2.5rem';
                  list.style.margin = '1em 0';
                  
                  if (list.tagName === 'UL') {
                    list.style.listStyleType = 'disc';
                  } else {
                    list.style.listStyleType = 'decimal';
                  }
                } else {
                  list.style.paddingLeft = '1.5rem';
                  list.style.margin = '0.25em 0';
                  
                  if (list.tagName === 'UL') {
                    list.style.listStyleType = level === 2 ? 'circle' : 'square';
                  } else {
                    list.style.listStyleType = level === 2 ? 'lower-alpha' : 'lower-roman';
                  }
                }
                
                list.style.listStylePosition = 'outside';
                list.style.display = 'block';
              });
              
              handleInput();
            }
          }, 0);
          
          return;
        }
      }
    }
  };

  // Função helper para determinar o nível da lista
  const getListLevel = (list: Element): number => {
    let level = 1;
    let parent = list.parentElement;
    
    while (parent) {
      if (parent.tagName === 'LI' || parent.tagName === 'UL' || parent.tagName === 'OL') {
        if (parent.tagName === 'UL' || parent.tagName === 'OL') {
          level++;
        }
      }
      parent = parent.parentElement;
    }
    
    return level;
  };

  const insertLink = () => {
    const url = prompt('Digite a URL do link:');
    if (url) {
      executeCommand('createLink', url);
    }
  };

  const changeHeading = (tag: string) => {
    executeCommand('formatBlock', tag);
  };

  return (
    <div className={`rich-text-editor border border-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="bg-gray-50 border-b p-3 flex flex-wrap gap-1 items-center">
        {/* Histórico */}
        <div className="flex border-r pr-2 mr-2">
          <button
            type="button"
            onClick={() => executeCommand('undo')}
            className="p-2 rounded hover:bg-gray-200 transition-colors"
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand('redo')}
            className="p-2 rounded hover:bg-gray-200 transition-colors"
            title="Refazer (Ctrl+Y)"
          >
            <Redo2 size={16} />
          </button>
        </div>

        {/* Estilos de cabeçalho */}
        <div className="border-r pr-2 mr-2">
          <select
            onChange={(e) => changeHeading(e.target.value)}
            className="px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {HEADING_STYLES.map(style => (
              <option key={style.value} value={style.value}>
                {style.name}
              </option>
            ))}
          </select>
        </div>

        {/* Fonte */}
        <div className="border-r pr-2 mr-2 flex gap-1">
          <select
            onChange={(e) => executeCommand('fontName', e.target.value)}
            className="px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Fonte</option>
            {FONT_FAMILIES.map(font => (
              <option key={font.value} value={font.value}>
                {font.name}
              </option>
            ))}
          </select>
          
          <select
            onChange={(e) => executeCommand('fontSize', e.target.value)}
            className="px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tamanho</option>
            {FONT_SIZES.map(size => (
              <option key={size.value} value={size.value}>
                {size.name}
              </option>
            ))}
          </select>
        </div>

        {/* Formatação básica */}
        <div className="flex border-r pr-2 mr-2">
          {formatButtons.map(button => (
            <button
              key={button.command}
              type="button"
              onClick={() => executeCommand(button.command)}
              className={`p-2 rounded transition-colors ${
                isCommandActive(button.command)
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-200'
              }`}
              title={button.title}
            >
              {button.icon}
            </button>
          ))}
        </div>

        {/* Cores */}
        <div className="flex border-r pr-2 mr-2 relative">
          {/* Cor do texto */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTextColorPicker(!showTextColorPicker)}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Cor do texto"
            >
              <Type size={16} />
            </button>
            
            {showTextColorPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg p-2 z-10">
                <div className="grid grid-cols-4 gap-1">
                  {TEXT_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        executeCommand('foreColor', color);
                        setShowTextColorPicker(false);
                      }}
                      className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Cor de fundo */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBgColorPicker(!showBgColorPicker)}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Cor de fundo"
            >
              <Palette size={16} />
            </button>
            
            {showBgColorPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg p-2 z-10">
                <div className="grid grid-cols-4 gap-1">
                  {BACKGROUND_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        executeCommand('backColor', color);
                        setShowBgColorPicker(false);
                      }}
                      className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                      style={{ 
                        backgroundColor: color === 'transparent' ? 'white' : color,
                        backgroundImage: color === 'transparent' ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)' : 'none',
                        backgroundSize: color === 'transparent' ? '4px 4px' : 'auto',
                        backgroundPosition: color === 'transparent' ? '0 0, 0 2px, 2px -2px, -2px 0px' : 'auto'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Alinhamento */}
        <div className="flex border-r pr-2 mr-2">
          {alignButtons.map(button => (
            <button
              key={button.command}
              type="button"
              onClick={() => executeCommand(button.command)}
              className={`p-2 rounded transition-colors ${
                isCommandActive(button.command)
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-200'
              }`}
              title={button.title}
            >
              {button.icon}
            </button>
          ))}
        </div>

        {/* Listas */}
        <div className="flex border-r pr-2 mr-2">
          {listButtons.map(button => (
            <button
              key={button.command}
              type="button"
              onClick={() => executeCommand(button.command)}
              className={`p-2 rounded transition-colors ${
                isCommandActive(button.command)
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-200'
              }`}
              title={button.title}
            >
              {button.icon}
            </button>
          ))}
        </div>

        {/* Link */}
        <div className="border-r pr-2 mr-2">
          <button
            type="button"
            onClick={insertLink}
            className="p-2 rounded hover:bg-gray-200 transition-colors"
            title="Inserir link"
          >
            <Link size={16} />
          </button>
        </div>

        {/* Preview */}
        <div>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className={`p-2 rounded transition-colors ${
              showPreview ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'
            }`}
            title="Alternar preview"
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex" style={{ height: '400px' }}>
        {/* Editor */}
        <div className={showPreview ? 'w-1/2 border-r' : 'w-full'}>
          <div
            ref={editorRef}
            contentEditable="true"
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={(e) => {
              // Garantir LTR quando focar
              const target = e.currentTarget;
              target.style.direction = 'ltr';
              target.style.textAlign = 'left';
              target.style.unicodeBidi = 'bidi-override';
              
              // Se vazio, adicionar parágrafo inicial
              if (!target.innerHTML || target.innerHTML === '<br>') {
                target.innerHTML = '<p style="direction: ltr; unicode-bidi: bidi-override;"><br></p>';
                
                // Posicionar cursor no início
                const range = document.createRange();
                const selection = window.getSelection();
                const p = target.querySelector('p');
                if (p) {
                  range.setStart(p, 0);
                  range.collapse(true);
                  selection?.removeAllRanges();
                  selection?.addRange(range);
                }
              }
            }}
            onPaste={(e) => {
              e.preventDefault();
              const text = e.clipboardData?.getData('text/plain') || '';
              document.execCommand('insertHTML', false, `<span style="direction: ltr; unicode-bidi: bidi-override;">${text}</span>`);
            }}
            className="h-full p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset overflow-y-auto"
            style={{ 
              minHeight: '100%',
              direction: 'ltr !important' as any,
              textAlign: 'left',
              unicodeBidi: 'bidi-override',
              writingMode: 'horizontal-tb',
              textOrientation: 'mixed',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
            dir="ltr"
            lang="pt-BR"
            spellCheck={true}
          >
            {!value && (
              <p style={{ direction: 'ltr', textAlign: 'left', unicodeBidi: 'bidi-override' }}>
                <br />
              </p>
            )}
          </div>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="w-1/2 bg-gray-50">
            <div className="h-full p-4 overflow-y-auto">
              <div className="text-sm text-gray-600 mb-2 border-b pb-2">
                📋 Preview
              </div>
              <div 
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: value }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="bg-gray-50 border-t px-4 py-2 text-xs text-gray-500 flex justify-between">
        <div>
          Caracteres: {value.replace(/<[^>]*>/g, '').length}
        </div>
        <div>
          💡 Use Ctrl+B/I/U para formatação rápida
        </div>
      </div>

      {/* Click outside to close color pickers */}
      {(showTextColorPicker || showBgColorPicker) && (
        <div 
          className="fixed inset-0 z-5"
          onClick={() => {
            setShowTextColorPicker(false);
            setShowBgColorPicker(false);
          }}
        />
      )}
      
    </div>
  );
};

// Estilos CSS para corrigir direção do texto
const editorStyles = `
  .rich-text-editor [contenteditable] {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: bidi-override !important;
    writing-mode: horizontal-tb !important;
    text-orientation: mixed !important;
  }
  
  .rich-text-editor [contenteditable] p,
  .rich-text-editor [contenteditable] div,
  .rich-text-editor [contenteditable] span,
  .rich-text-editor [contenteditable] h1,
  .rich-text-editor [contenteditable] h2,
  .rich-text-editor [contenteditable] h3,
  .rich-text-editor [contenteditable] strong,
  .rich-text-editor [contenteditable] em,
  .rich-text-editor [contenteditable] u,
  .rich-text-editor [contenteditable] strike {
    direction: ltr !important;
    unicode-bidi: bidi-override !important;
    text-align: left !important;
  }
  
  /* Estilos específicos para listas */
  .rich-text-editor [contenteditable] ul {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: bidi-override !important;
    list-style-type: disc !important;
    list-style-position: outside !important;
    margin: 1em 0 !important;
    padding-left: 2.5rem !important;
    margin-left: 0 !important;
    display: block !important;
  }
  
  .rich-text-editor [contenteditable] ol {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: bidi-override !important;
    list-style-type: decimal !important;
    list-style-position: outside !important;
    margin: 1em 0 !important;
    padding-left: 2.5rem !important;
    margin-left: 0 !important;
    display: block !important;
  }
  
  .rich-text-editor [contenteditable] li {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: bidi-override !important;
    display: list-item !important;
    list-style-position: outside !important;
    margin: 0.25em 0 !important;
    padding: 0 !important;
    margin-left: 0 !important;
    text-indent: 0 !important;
  }
  
  .rich-text-editor [contenteditable] ul ul {
    list-style-type: circle !important;
    margin: 0.5em 0 !important;
    padding-left: 1.5rem !important;
  }
  
  .rich-text-editor [contenteditable] ul ul ul {
    list-style-type: square !important;
  }
  
  .rich-text-editor [contenteditable] ol ol {
    list-style-type: lower-alpha !important;
    margin: 0.5em 0 !important;
    padding-left: 1.5rem !important;
  }
  
  .rich-text-editor [contenteditable] ol ol ol {
    list-style-type: lower-roman !important;
  }
  
  /* Reset para RTL/árabe/hebraico */
  .rich-text-editor [contenteditable] [dir="rtl"],
  .rich-text-editor [contenteditable] [lang="ar"],
  .rich-text-editor [contenteditable] [lang="he"] {
    direction: ltr !important;
    unicode-bidi: bidi-override !important;
    text-align: left !important;
  }
  
  /* Forçar cursor no início da linha */
  .rich-text-editor [contenteditable]:focus {
    text-align: left !important;
    direction: ltr !important;
  }
  
  /* Override global para garantir que listas apareçam */
  .rich-text-editor [contenteditable] ul, 
  .rich-text-editor [contenteditable] ol {
    list-style: inherit !important;
    padding-inline-start: 2.5rem !important;
    margin-block-start: 1em !important;
    margin-block-end: 1em !important;
  }
  
  .rich-text-editor [contenteditable] li {
    list-style-type: inherit !important;
  }
  
  /* Corrigir para navegadores que resetam listas */
  .rich-text-editor [contenteditable] ul:not([style*="list-style-type: none"]) {
    list-style-type: disc !important;
  }
  
  .rich-text-editor [contenteditable] ol:not([style*="list-style-type: none"]) {
    list-style-type: decimal !important;
  }
`;

// Adicionar estilos ao head se não existirem
if (typeof document !== 'undefined') {
  const styleId = 'rich-editor-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = editorStyles;
    document.head.appendChild(style);
  }
}