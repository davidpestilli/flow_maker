// pages/HtmlDocument.tsx - Editor de Documentos HTML Ricos
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Save, FileText, Image as ImageIcon, Video, Wand2, Upload, Eye, Download, Share2, Settings, Bold, Italic, Underline as UnderlineIcon, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Type, Palette, HelpCircle, MoreVertical, Trash2, Link, LinkIcon, ChevronDown, EyeOff, ArrowLeft, FolderPlus, Folder, FolderOpen, Edit3, X } from 'lucide-react';
import HtmlDocumentCard from '../components/HtmlDocumentCard';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { ImageOperations } from '../services/FlowServiceFiles/imageOperations';
import { VideoOperations } from '../services/FlowServiceFiles/videoOperations';
import { HtmlDocumentService, type HtmlDocumentDetailed } from '../services/htmlDocumentService';
import { FoldersService, type FolderDetailed } from '../services/foldersService';
import type { PublishedDocument } from '../types/publishedDocument';
import type { FolderDropdownOption } from '../types/folderTypes';
import { DeepseekTextService } from '../services/deepseekTextService';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import TiptapLink from '@tiptap/extension-link';
import ListItem from '@tiptap/extension-list-item';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import FontFamily from '@tiptap/extension-font-family';
import FontSize from '@tiptap/extension-font-size';
import Heading from '@tiptap/extension-heading';
import { EnhancedImage } from '../extensions/EnhancedImageExtension';
import { EnhancedVideo } from '../extensions/EnhancedVideoExtension';
import CustomPromptHelpModal from '../components/CustomPromptHelpModal';

interface HtmlDocumentProps {
  onPublishDocument?: (document: HtmlDocumentDetailed) => void;
  onDeleteDocument?: (documentId: string) => void;
  editDocumentId?: string | null; // Novo: ID do documento para editar
  onClearEditDocumentId?: () => void; // Função para limpar o editDocumentId
  onGoBack?: () => void; // Função para voltar à tela anterior
}

// Usar interface do serviço para consistência
type DocumentData = HtmlDocumentDetailed;

// Função para converter HtmlDocumentDetailed para PublishedDocument
const convertToPublishedDocument = (doc: HtmlDocumentDetailed): PublishedDocument => ({
  id: doc.id || '',
  title: doc.title,
  content: doc.content,
  description: doc.description || '',
  is_public: doc.is_public || false,
  created_at: doc.created_at || new Date().toISOString(),
  updated_at: doc.updated_at || new Date().toISOString(),
  user_id: doc.user_id || '',
  folderId: doc.folder_id || null,
  tags: doc.tags || [],
  wordCount: doc.word_count || 0,
  characterCount: doc.character_count || 0,
  readingTimeMinutes: doc.reading_time_minutes || 0
});

// Função para criar opções de dropdown de pastas
const createFolderDropdownOptions = (folders: FolderDetailed[]): FolderDropdownOption[] => {
  const options: FolderDropdownOption[] = [
    {
      id: null,
      name: 'Raiz (Todos os Documentos)',
      type: 'root',
      level: 0
    }
  ];

  folders.forEach(folder => {
    options.push({
      id: folder.id || '',
      name: folder.name,
      type: 'folder',
      level: 0
    });
  });

  return options;
};

const HtmlDocument: React.FC<HtmlDocumentProps> = ({ onPublishDocument, onDeleteDocument, editDocumentId = null, onClearEditDocumentId, onGoBack }) => {
  // Estados principais
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [currentDocument, setCurrentDocument] = useState<DocumentData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setSaving] = useState(false);
  
  // Estados do editor
  const [title, setTitle] = useState('Novo Documento');
  
  // Estados de UI
  const [showPreview, setShowPreview] = useState(false);
  const [activePanel, setActivePanel] = useState<'content' | 'media' | 'ai' | 'settings'>('content');
  
  // Estados da IA
  const [customPrompt, setCustomPrompt] = useState('');
  
  // Estados de controle de visibilidade (similar ao Creator)
  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  // Função para alternar visibilidade do header (afeta o layout global via App)
  const toggleHeaderVisibility = () => {
    setHeaderCollapsed(prev => !prev);
    
    // Aplicar o mesmo estilo do slideControls no App.tsx
    const appContainer = document.querySelector('.bg-gray-50') || document.body.children[0];
    const navbar = document.querySelector('[data-navbar]') || 
                   document.querySelector('.navbar') || 
                   document.querySelector('nav') ||
                   appContainer?.children[0];
    
    const newCollapsed = !headerCollapsed;
    
    if (navbar && appContainer) {
      if (newCollapsed) {
        // Aplicar estilo similar ao slideControls.getHeaderStyle()
        navbar.style.transform = 'translateY(-118px)'; // HEADER_HEIGHT = 118px
        navbar.style.transition = 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)';
        navbar.style.position = 'absolute';
        navbar.style.zIndex = '20';
        navbar.style.width = '100%';
        navbar.style.top = '0';
        
        // Aplicar estilo no container principal para ganhar espaço
        appContainer.style.height = '100vh';
      } else {
        // Resetar estilos
        navbar.style.transform = 'translateY(0)';
        navbar.style.transition = 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)';
        navbar.style.position = 'relative';
        navbar.style.zIndex = '';
        navbar.style.top = 'auto';
        
        appContainer.style.height = '';
      }
    }
  };
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [showCustomPromptHelp, setShowCustomPromptHelp] = useState(false);
  
  // Estados de templates
  const [showTemplates, setShowTemplates] = useState(false);
  
  // Estados para upload de mídia
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Estados para controle de dados
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados para controle de dropdown e delete
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Estados para formatação avançada
  const [selectedFont, setSelectedFont] = useState('Inter');
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [selectedFontSize, setSelectedFontSize] = useState(16);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [showFontSizePicker, setShowFontSizePicker] = useState(false);
  
  // Estados para link
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [isEditingLink, setIsEditingLink] = useState(false);

  // Estados para pastas
  const [folders, setFolders] = useState<FolderDetailed[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [currentFolderName, setCurrentFolderName] = useState<string>('Todos os Documentos');
  const [isLoadingFolders, setIsLoadingFolders] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showRenameFolderModal, setShowRenameFolderModal] = useState(false);
  const [selectedFolderForRename, setSelectedFolderForRename] = useState<FolderDetailed | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);
  const [showFolderDropdown, setShowFolderDropdown] = useState<string | null>(null);
  const [showMoveDocumentModal, setShowMoveDocumentModal] = useState(false);
  const [selectedDocumentForMove, setSelectedDocumentForMove] = useState<DocumentData | null>(null);

  // Estados para funcionalidades do Publisher
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDocumentForView, setSelectedDocumentForView] = useState<DocumentData | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedDocumentForShare, setSelectedDocumentForShare] = useState<DocumentData | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Configuração do Tiptap Editor
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Remover extensões padrão para usar configurações customizadas
        image: false,
        video: false,
        link: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      Placeholder.configure({
        placeholder: 'Comece a escrever seu documento...',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color.configure({
        types: ['textStyle'],
      }),
      FontFamily.configure({
        types: ['textStyle'],
      }),
      FontSize.configure({
        types: ['textStyle'],
      }),
      BulletList.configure({
        HTMLAttributes: {
          class: 'my-bullet-list',
        },
      }),
      OrderedList.configure({
        HTMLAttributes: {
          class: 'my-ordered-list',
        },
      }),
      ListItem,
      TiptapLink.configure({
        openOnClick: false,
        linkOnPaste: true,
        autolink: true,
        HTMLAttributes: {
          class: 'text-blue-600 underline hover:text-blue-800 cursor-pointer',
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        protocols: ['http', 'https', 'mailto'],
      }),
      // Extensões melhoradas para mídia com controles avançados - no final para prioridade
      EnhancedImage.configure({
        allowResize: true,
        allowCaption: true,
        allowFloat: true,
      }),
      EnhancedVideo.configure({
        allowResize: true,
        allowCaption: true,
        allowFloat: true,
      }),
    ],
    content: '<h1>Novo Documento</h1><p>Comece a escrever aqui...</p>',
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[500px] p-4 tiptap-editor',
      },
    },
  });

  // Carregar documentos e pastas ao montar o componente
  useEffect(() => {
    loadFolders();
    loadUserDocuments();
  }, []);



  // Novo useEffect para carregar documento específico para edição
  useEffect(() => {
    if (editDocumentId && documents.length > 0) {
      const documentToEdit = documents.find(doc => doc.id === editDocumentId);
      if (documentToEdit) {
        setCurrentDocument(documentToEdit);
        setTitle(documentToEdit.title);
        setIsEditing(true);
        
        // Limpar o editDocumentId após carregar o documento
        if (onClearEditDocumentId) {
          onClearEditDocumentId();
        }
      }
    }
  }, [editDocumentId, documents, onClearEditDocumentId]);

  // Sincronizar currentDocument com editor quando ambos estão disponíveis
  useEffect(() => {
    if (editor && currentDocument && currentDocument.content && currentDocument.id) {
      setTimeout(() => {
        editor.commands.setContent(currentDocument.content);
      }, 150);
    }
  }, [editor, currentDocument?.id]); // Use ID instead of content to avoid loops

  // Fechar dropdowns quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Não fechar se clicou dentro de um dropdown
      if (target.closest('.dropdown-container')) {
        return;
      }
      
      // Não fechar se clicou dentro do modal de link
      if (target.closest('.link-modal') || target.closest('button[title*="Link"]')) {
        return;
      }
      
      // Fechar dropdown de documentos
      setActiveDropdown(null);
      
      setShowColorPicker(false);
      setShowFontPicker(false);
      setShowFontSizePicker(false);
      setShowIconPicker(false);
      setShowLinkModal(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Cleanup dos estilos quando sair do componente
  useEffect(() => {
    return () => {
      // Limpar estilos ao desmontar o componente
      const appContainer = document.querySelector('.bg-gray-50') || document.body.children[0];
      const navbar = document.querySelector('[data-navbar]') || 
                     document.querySelector('.navbar') || 
                     document.querySelector('nav') ||
                     appContainer?.children[0];
      
      if (navbar && appContainer) {
        navbar.style.transform = '';
        navbar.style.transition = '';
        navbar.style.position = '';
        navbar.style.zIndex = '';
        navbar.style.top = '';
        appContainer.style.height = '';
      }
    };
  }, []);

  // Função para carregar documentos do usuário
  const loadUserDocuments = async (folderId: string | null = currentFolderId) => {
    setIsLoadingDocuments(true);
    setError(null);

    try {
      const result = await HtmlDocumentService.loadUserDocuments({
        showAllUsers: true, // Carregar documentos de todos os usuários
        folderId: folderId
      });

      if (result.success && result.documents) {
        setDocuments(result.documents);
      } else {
        setError(result.error || 'Erro ao carregar documentos');
        console.error('❌ Erro ao carregar documentos:', result.error);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setError(`Erro inesperado: ${errorMessage}`);
      console.error('❌ Erro inesperado ao carregar documentos:', error);
    } finally {
      setIsLoadingDocuments(false);
    }
  };

  // Função para carregar pastas
  const loadFolders = async () => {
    setIsLoadingFolders(true);
    setFolderError(null);

    try {
      const result = await FoldersService.loadUserFolders();

      if (result.success && result.folders) {
        setFolders(result.folders);
      } else {
        setFolderError(result.error || 'Erro ao carregar pastas');
        console.error('❌ Erro ao carregar pastas:', result.error);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setFolderError(`Erro inesperado: ${errorMessage}`);
      console.error('❌ Erro inesperado ao carregar pastas:', error);
    } finally {
      setIsLoadingFolders(false);
    }
  };

  // Função para criar pasta
  const handleCreateFolder = async (name: string) => {
    setFolderError(null);

    const validation = FoldersService.validateFolderName(name);
    if (!validation.valid) {
      setFolderError(validation.error || 'Nome inválido');
      return;
    }

    try {
      const result = await FoldersService.createFolder(name);

      if (result.success) {
        await loadFolders();
        setShowCreateFolderModal(false);
        setNewFolderName('');
      } else {
        setFolderError(result.error || 'Erro ao criar pasta');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setFolderError(`Erro inesperado: ${errorMessage}`);
    }
  };

  // Função para renomear pasta
  const handleRenameFolder = async (folderId: string, newName: string) => {
    setFolderError(null);

    const validation = FoldersService.validateFolderName(newName);
    if (!validation.valid) {
      setFolderError(validation.error || 'Nome inválido');
      return;
    }

    try {
      const result = await FoldersService.renameFolder(folderId, newName);

      if (result.success) {
        await loadFolders();
        setShowRenameFolderModal(false);
        setSelectedFolderForRename(null);
        setNewFolderName('');
      } else {
        setFolderError(result.error || 'Erro ao renomear pasta');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setFolderError(`Erro inesperado: ${errorMessage}`);
    }
  };

  // Função para deletar pasta
  const handleDeleteFolder = async (folder: FolderDetailed) => {
    if (!confirm(`Tem certeza que deseja deletar a pasta "${folder.name}"?\n\nTodos os documentos desta pasta serão movidos para a raiz.\nEsta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      const result = await FoldersService.deleteFolder(folder.id!);

      if (result.success) {
        await loadFolders();
        // Se estava visualizando a pasta deletada, voltar para raiz
        if (currentFolderId === folder.id) {
          setCurrentFolderId(null);
          setCurrentFolderName('Todos os Documentos');
          await loadUserDocuments(null);
        }
      } else {
        setFolderError(result.error || 'Erro ao deletar pasta');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setFolderError(`Erro inesperado: ${errorMessage}`);
    }
  };

  // Função para navegar para uma pasta
  const handleSelectFolder = async (folder: FolderDetailed | null) => {
    if (folder) {
      setCurrentFolderId(folder.id!);
      setCurrentFolderName(folder.name);
    } else {
      setCurrentFolderId(null);
      setCurrentFolderName('Todos os Documentos');
    }

    await loadUserDocuments(folder?.id || null);
  };

  // Handlers para funcionalidades do Publisher
  const handleViewDocument = (document: DocumentData) => {
    setSelectedDocumentForView(document);
    setShowViewModal(true);
  };

  const handleShareDocument = (document: DocumentData) => {
    setSelectedDocumentForShare(document);
    setShowShareModal(true);
  };

  const handleCloneDocument = async (document: DocumentData) => {
    try {
      const clonedDoc = {
        ...document,
        id: crypto.randomUUID(),
        title: `${document.title} (Cópia)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const result = await HtmlDocumentService.saveDocument(clonedDoc);
      if (result.success) {
        await loadUserDocuments();
        alert('✅ Documento clonado com sucesso!');
      } else {
        alert(`❌ Erro ao clonar documento: ${result.error}`);
      }
    } catch (error) {
      alert('❌ Erro inesperado ao clonar documento');
    }
  };

  const handleSaveDocumentToSupabase = async (documentId: string) => {
    // Este handler pode ser usado para sync manual se necessário
    alert('✅ Documento já está sincronizado com o Supabase');
  };

  const handleDeleteDocumentFromSupabase = async (documentId: string) => {
    // Reutilizar a função de delete existente
    const document = documents.find(doc => doc.id === documentId);
    if (document) {
      await handleDeleteDocument(documentId, document.title);
    }
  };

  // Função para mover documento para uma pasta
  const handleMoveDocument = async (documentId: string, targetFolderId: string | null) => {
    try {
      const result = await HtmlDocumentService.moveDocumentToFolder(documentId, targetFolderId);

      if (result.success) {
        // Recarregar documentos da pasta atual
        await loadUserDocuments();
        await loadFolders();
        setShowMoveDocumentModal(false);
        setSelectedDocumentForMove(null);
      } else {
        alert(`Erro ao mover documento: ${result.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      alert(`Erro inesperado ao mover documento: ${errorMessage}`);
    }
  };

  // Função para deletar documento
  const handleDeleteDocument = async (documentId: string, documentTitle: string) => {
    if (!confirm(`Tem certeza que deseja deletar o documento "${documentTitle}"?\n\nEsta ação não pode ser desfeita.`)) {
      return;
    }

    setIsDeleting(true);
    setActiveDropdown(null);

    try {
      const result = await HtmlDocumentService.deleteDocument(documentId);
      
      if (result.success) {
        // Remover o documento da lista local
        setDocuments(prev => prev.filter(doc => doc.id !== documentId));
        
        // Se o documento deletado era o atual, limpar o editor
        if (currentDocument?.id === documentId) {
          setCurrentDocument(null);
          setTitle('');
          if (editor) {
            editor.commands.setContent('<h1>Novo Documento</h1><p>Comece a escrever aqui...</p>');
          }
          setIsEditing(false);
        }
        
        // Notificar o componente pai para sincronizar com outras abas (como Publisher)
        if (onDeleteDocument) {
          onDeleteDocument(documentId);
        }
        
      } else {
        alert(`Erro ao deletar documento:\n\n${result.error}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      alert(`Erro inesperado ao deletar documento:\n\n${errorMessage}`);
      console.error('❌ Erro ao deletar documento:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Funções para gerenciamento de links
  const handleOpenLinkModal = () => {
    if (!editor) {
      console.warn('Editor não está disponível');
      return;
    }

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to);
    
    
    // Verificar se já existe um link selecionado
    const linkAttrs = editor.getAttributes('link');
    
    if (linkAttrs.href) {
      // Editando link existente
      setIsEditingLink(true);
      setLinkUrl(linkAttrs.href);
      setLinkText(selectedText || linkAttrs.href);
    } else {
      // Criando novo link
      setIsEditingLink(false);
      setLinkUrl('');
      setLinkText(selectedText);
    }
    
    setShowLinkModal(true);
  };

  const handleSaveLink = () => {
    if (!linkUrl.trim()) {
      alert('Por favor, insira uma URL válida');
      return;
    }

    if (!editor) {
      console.warn('Editor não está disponível para salvar link');
      return;
    }

    // Validação básica de URL
    let validUrl = linkUrl.trim();
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://') && !validUrl.startsWith('mailto:')) {
      validUrl = 'https://' + validUrl;
    }

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to);

    if (isEditingLink) {
      // Atualizar link existente
      editor.chain().focus().updateAttributes('link', { href: validUrl }).run();
    } else {
      // Criar novo link
      if (selectedText) {
        // Há texto selecionado - transformar em link
        editor.chain().focus().toggleLink({ href: validUrl }).run();
      } else if (linkText.trim()) {
        // Não há texto selecionado - inserir texto com link
        editor.chain().focus().insertContent(`<a href="${validUrl}">${linkText.trim()}</a>`).run();
      } else {
        // Usar URL como texto do link
        editor.chain().focus().insertContent(`<a href="${validUrl}">${validUrl}</a>`).run();
      }
    }

    handleCloseLinkModal();
  };

  const handleRemoveLink = () => {
    editor.chain().focus().unsetLink().run();
    handleCloseLinkModal();
  };

  const handleCloseLinkModal = () => {
    setShowLinkModal(false);
    setLinkUrl('');
    setLinkText('');
    setIsEditingLink(false);
  };

  // Função para tornar links clicáveis no modo Preview
  const handlePreviewLinkClick = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    
    // Verificar se clicou em um link
    if (target.tagName === 'A' || target.closest('a')) {
      const linkElement = target.tagName === 'A' ? target as HTMLAnchorElement : target.closest('a') as HTMLAnchorElement;
      
      if (linkElement && linkElement.href) {
        event.preventDefault();
        
        // Abrir link em nova aba
        window.open(linkElement.href, '_blank', 'noopener,noreferrer');
      }
    }
  };

  // Templates inspiradores
  const documentTemplates = [
    {
      id: 'blank',
      title: 'Documento em Branco',
      description: 'Comece do zero com um documento vazio',
      content: `
        <h1 style="color: #2563eb; font-family: 'Georgia'; text-align: center; margin-bottom: 2rem;">
          ✨ Novo Documento
        </h1>
        <p style="font-family: 'Inter'; color: #374151; text-align: center; font-size: 18px; line-height: 1.6;">
          Comece a escrever aqui e crie algo incrível...
        </p>
      `,
      preview: '📄'
    },
    {
      id: 'article',
      title: 'Artigo Moderno',
      description: 'Template elegante para artigos e posts de blog',
      content: `
        <div style="max-width: 800px; margin: 0 auto; padding: 2rem;">
          <h1 style="color: #1e293b; font-family: 'Georgia'; font-size: 3rem; line-height: 1.2; text-align: center; margin-bottom: 1rem; font-weight: bold;">
            🎯 O Título do Seu Artigo Vai Aqui
          </h1>
          
          <p style="text-align: center; color: #64748b; font-family: 'Inter'; font-style: italic; margin-bottom: 3rem; font-size: 1.1rem;">
            <span style="color: #3b82f6;">✍️ Por: Seu Nome</span> • 
            <span style="color: #059669;">📅 ${new Date().toLocaleDateString('pt-BR')}</span> • 
            <span style="color: #dc2626;">⏱️ 5 min de leitura</span>
          </p>

          <h2 style="color: #0ea5e9; font-family: 'Georgia'; font-size: 1.8rem; margin-top: 2.5rem; margin-bottom: 1rem; border-left: 4px solid #0ea5e9; padding-left: 1rem;">
            🚀 Introdução Impactante
          </h2>
          <p style="font-family: 'Inter'; color: #374151; font-size: 1.1rem; line-height: 1.7; text-align: justify;">
            Comece com uma <strong style="color: #1e293b;">introdução que prenda a atenção</strong> do leitor. Use estatísticas surpreendentes, perguntas provocativas ou histórias interessantes para fisgar seu público desde as primeiras linhas.
          </p>

          <h2 style="color: #16a34a; font-family: 'Georgia'; font-size: 1.8rem; margin-top: 2.5rem; margin-bottom: 1rem; border-left: 4px solid #16a34a; padding-left: 1rem;">
            💡 Desenvolvimento das Ideias
          </h2>
          <p style="font-family: 'Inter'; color: #374151; font-size: 1.1rem; line-height: 1.7; text-align: justify;">
            Desenvolva suas ideias principais aqui. Use <em style="color: #7c3aed;">exemplos práticos</em>, dados concretos e argumentos sólidos para sustentar seus pontos de vista.
          </p>

          <ul style="font-family: 'Inter'; color: #374151; font-size: 1.1rem; line-height: 1.7; margin: 1.5rem 0; padding-left: 1.5rem;">
            <li style="margin-bottom: 0.5rem;">📌 <strong>Ponto chave 1:</strong> Explicação detalhada</li>
            <li style="margin-bottom: 0.5rem;">📌 <strong>Ponto chave 2:</strong> Com exemplos práticos</li>
            <li style="margin-bottom: 0.5rem;">📌 <strong>Ponto chave 3:</strong> Dados e evidências</li>
          </ul>

          <h2 style="color: #dc2626; font-family: 'Georgia'; font-size: 1.8rem; margin-top: 2.5rem; margin-bottom: 1rem; border-left: 4px solid #dc2626; padding-left: 1rem;">
            ✨ Conclusão Memorável
          </h2>
          <p style="font-family: 'Inter'; color: #374151; font-size: 1.1rem; line-height: 1.7; text-align: justify;">
            Finalize com uma <strong style="background: linear-gradient(120deg, #f59e0b 0%, #dc2626 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">conclusão que inspire ação</strong>. Resuma os pontos principais e deixe o leitor com algo valioso para levar consigo.
          </p>

          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 1.5rem; border-radius: 12px; margin-top: 2rem; text-align: center;">
            <p style="color: white; font-family: 'Inter'; font-size: 1.1rem; margin: 0; font-weight: 500;">
              💬 <strong>O que você achou deste artigo? Compartilhe sua opinião nos comentários!</strong>
            </p>
          </div>
        </div>
      `,
      preview: '📰'
    },
    {
      id: 'report',
      title: 'Relatório Executivo',
      description: 'Template profissional para relatórios corporativos',
      content: `
        <div style="max-width: 900px; margin: 0 auto; font-family: 'Inter'; color: #1e293b;">
          <!-- Header -->
          <div style="text-align: center; padding: 2rem 0; border-bottom: 3px solid #0ea5e9; margin-bottom: 2rem;">
            <h1 style="color: #0f172a; font-family: 'Georgia'; font-size: 2.5rem; margin-bottom: 0.5rem; font-weight: bold;">
              📊 RELATÓRIO EXECUTIVO
            </h1>
            <h2 style="color: #64748b; font-size: 1.5rem; margin: 0; font-weight: 400;">
              [Título do Projeto/Análise]
            </h2>
          </div>

          <!-- Info Box -->
          <div style="background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%); padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem; border-left: 6px solid #3b82f6;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <p style="margin: 0; font-size: 1rem;"><strong style="color: #1e40af;">📅 Data:</strong> <span style="color: #475569;">${new Date().toLocaleDateString('pt-BR')}</span></p>
              <p style="margin: 0; font-size: 1rem;"><strong style="color: #1e40af;">👤 Responsável:</strong> <span style="color: #475569;">[Seu Nome]</span></p>
              <p style="margin: 0; font-size: 1rem;"><strong style="color: #1e40af;">📋 Departamento:</strong> <span style="color: #475569;">[Departamento]</span></p>
              <p style="margin: 0; font-size: 1rem;"><strong style="color: #1e40af;">🎯 Status:</strong> <span style="background: #dcfce7; color: #166534; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem; font-weight: 500;">Concluído</span></p>
            </div>
          </div>

          <!-- Resumo Executivo -->
          <div style="margin-bottom: 2.5rem;">
            <h2 style="color: #dc2626; font-family: 'Georgia'; font-size: 1.8rem; margin-bottom: 1rem; display: flex; align-items: center;">
              <span style="background: #dc2626; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 1rem;">✨</span>
              Resumo Executivo
            </h2>
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 1.5rem;">
              <p style="margin: 0; font-size: 1.1rem; line-height: 1.6; color: #7f1d1d;">
                <strong>Este relatório apresenta uma análise abrangente dos principais resultados obtidos no período analisado.</strong> Os dados coletados revelam insights importantes que impactam diretamente as estratégias futuras da organização.
              </p>
            </div>
          </div>

          <!-- Objetivos -->
          <h2 style="color: #059669; font-family: 'Georgia'; font-size: 1.8rem; margin-bottom: 1rem; display: flex; align-items: center;">
            <span style="background: #059669; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 1rem;">🎯</span>
            Objetivos Estratégicos
          </h2>
          <ol style="font-size: 1.1rem; line-height: 1.7; padding-left: 1.5rem;">
            <li style="margin-bottom: 0.75rem; color: #374151;"><strong style="color: #059669;">Objetivo Principal:</strong> Análise detalhada dos indicadores de performance</li>
            <li style="margin-bottom: 0.75rem; color: #374151;"><strong style="color: #059669;">Objetivo Secundário:</strong> Identificação de oportunidades de melhoria</li>
            <li style="margin-bottom: 0.75rem; color: #374151;"><strong style="color: #059669;">Objetivo Complementar:</strong> Proposição de estratégias inovadoras</li>
          </ol>

          <!-- Metodologia -->
          <h2 style="color: #7c3aed; font-family: 'Georgia'; font-size: 1.8rem; margin-top: 2.5rem; margin-bottom: 1rem; display: flex; align-items: center;">
            <span style="background: #7c3aed; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 1rem;">🔬</span>
            Metodologia Aplicada
          </h2>
          <div style="background: #f8fafc; border-left: 4px solid #7c3aed; padding: 1.5rem;">
            <p style="margin: 0; font-size: 1.1rem; line-height: 1.7; color: #374151;">
              A metodologia empregada baseou-se em <strong style="color: #7c3aed;">análise quantitativa e qualitativa</strong>, utilizando ferramentas estatísticas avançadas e entrevistas estruturadas com stakeholders chave. O período de coleta compreendeu [período] com amostra de [tamanho] participantes.
            </p>
          </div>

          <!-- Resultados -->
          <h2 style="color: #ea580c; font-family: 'Georgia'; font-size: 1.8rem; margin-top: 2.5rem; margin-bottom: 1rem; display: flex; align-items: center;">
            <span style="background: #ea580c; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 1rem;">📈</span>
            Principais Resultados
          </h2>
          <ul style="font-size: 1.1rem; line-height: 1.7; padding-left: 1.5rem;">
            <li style="margin-bottom: 0.75rem; color: #374151;">📊 <strong style="color: #ea580c;">Indicador A:</strong> Crescimento de 25% em relação ao período anterior</li>
            <li style="margin-bottom: 0.75rem; color: #374151;">📊 <strong style="color: #ea580c;">Indicador B:</strong> Redução de custos operacionais em 15%</li>
            <li style="margin-bottom: 0.75rem; color: #374151;">📊 <strong style="color: #ea580c;">Indicador C:</strong> Aumento da satisfação do cliente para 92%</li>
          </ul>

          <!-- Conclusões -->
          <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 2rem; border-radius: 12px; margin-top: 2.5rem;">
            <h2 style="color: #f1f5f9; font-family: 'Georgia'; font-size: 1.8rem; margin-bottom: 1rem; display: flex; align-items: center;">
              <span style="background: #f59e0b; color: #1e293b; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 1rem;">🎯</span>
              Conclusões e Recomendações
            </h2>
            <p style="margin: 0 0 1rem 0; font-size: 1.1rem; line-height: 1.7;">
              Os resultados obtidos demonstram <strong style="color: #fbbf24;">tendências altamente positivas</strong> nos principais indicadores monitorados. Com base na análise realizada, recomenda-se:
            </p>
            <ol style="font-size: 1rem; line-height: 1.6; padding-left: 1.5rem; color: #e2e8f0;">
              <li style="margin-bottom: 0.5rem;">Manutenção das estratégias implementadas</li>
              <li style="margin-bottom: 0.5rem;">Expansão das práticas bem-sucedidas</li>
              <li style="margin-bottom: 0.5rem;">Monitoramento contínuo dos indicadores</li>
            </ol>
          </div>
        </div>
      `,
      preview: '📊'
    },
    {
      id: 'tutorial',
      title: 'Tutorial Interativo',
      description: 'Template moderno para tutoriais e guias passo a passo',
      content: `
        <div style="max-width: 900px; margin: 0 auto; font-family: 'Inter'; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border-radius: 16px; padding: 2rem;">
          
          <!-- Header with Badge -->
          <div style="text-align: center; margin-bottom: 3rem;">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; display: inline-block; padding: 0.5rem 1.5rem; border-radius: 25px; font-size: 0.875rem; font-weight: 600; margin-bottom: 1rem;">
              📚 TUTORIAL COMPLETO
            </div>
            <h1 style="color: #1e293b; font-family: 'Georgia'; font-size: 2.5rem; line-height: 1.2; margin-bottom: 1rem; font-weight: bold;">
              🎯 Como Dominar [Sua Skill]: Guia Definitivo
            </h1>
            <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 12px; padding: 1rem; display: inline-block; margin: 1rem;">
              <span style="color: #1e40af; font-weight: 600;">⏱️ Tempo: 15-20 minutos</span>
              <span style="color: #64748b; margin: 0 0.5rem;">•</span>
              <span style="background: #dcfce7; color: #166534; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem; font-weight: 500;">🟢 Nível Iniciante</span>
            </div>
          </div>

          <!-- Learning Objectives -->
          <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-left: 6px solid #10b981; border-radius: 12px; padding: 2rem; margin-bottom: 2rem;">
            <h2 style="color: #065f46; font-family: 'Georgia'; font-size: 1.8rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
              <span style="background: #10b981; color: white; width: 2.5rem; height: 2.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-right: 1rem;">🎓</span>
              O Que Você Vai Aprender
            </h2>
            <ul style="font-size: 1.1rem; line-height: 1.8; color: #374151; padding-left: 1.5rem;">
              <li style="margin-bottom: 0.75rem;"><span style="color: #10b981; font-weight: bold;">✨</span> <strong>Conceitos fundamentais</strong> e melhores práticas</li>
              <li style="margin-bottom: 0.75rem;"><span style="color: #10b981; font-weight: bold;">🔧</span> <strong>Técnicas avançadas</strong> para otimização</li>
              <li style="margin-bottom: 0.75rem;"><span style="color: #10b981; font-weight: bold;">🚀</span> <strong>Dicas profissionais</strong> para acelerar resultados</li>
              <li style="margin-bottom: 0.75rem;"><span style="color: #10b981; font-weight: bold;">💡</span> <strong>Casos práticos</strong> e exemplos reais</li>
            </ul>
          </div>

          <!-- Prerequisites -->
          <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
            <h3 style="color: #92400e; font-family: 'Georgia'; font-size: 1.4rem; margin-bottom: 1rem; display: flex; align-items: center;">
              <span style="background: #f59e0b; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; margin-right: 0.75rem;">⚡</span>
              Pré-requisitos
            </h3>
            <ul style="font-size: 1rem; line-height: 1.6; color: #451a03; padding-left: 1.5rem;">
              <li style="margin-bottom: 0.5rem;">📋 Conhecimento básico em [área relacionada]</li>
              <li style="margin-bottom: 0.5rem;">💻 Acesso a [ferramenta/software necessário]</li>
              <li style="margin-bottom: 0.5rem;">⏰ 15-20 minutos de tempo focado</li>
            </ul>
          </div>

          <!-- Step 1 -->
          <div style="background: white; border-radius: 12px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; border-radius: 25px; margin-bottom: 1.5rem;">
              <span style="background: white; color: #3b82f6; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; font-weight: bold; margin-right: 0.75rem;">1</span>
              <span style="font-weight: 600;">PASSO 1: Preparação e Setup</span>
            </div>
            <h3 style="color: #1e293b; font-family: 'Georgia'; font-size: 1.5rem; margin-bottom: 1rem;">🛠️ Configurando seu Ambiente</h3>
            <p style="font-size: 1.1rem; line-height: 1.7; color: #374151; text-align: justify; margin-bottom: 1rem;">
              Comece configurando seu ambiente de trabalho. Este é um passo crucial que <strong style="color: #3b82f6;">determinará o sucesso</strong> de todo o processo. Certifique-se de ter todos os recursos necessários à mão.
            </p>
            <div style="background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 1rem; border-radius: 8px;">
              <p style="margin: 0; font-size: 1rem; color: #0c4a6e; font-style: italic;">
                <strong>💡 Dica Pro:</strong> Organize seu workspace antes de começar - isso economizará tempo precioso mais tarde!
              </p>
            </div>
          </div>

          <!-- Step 2 -->
          <div style="background: white; border-radius: 12px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; border-radius: 25px; margin-bottom: 1.5rem;">
              <span style="background: white; color: #10b981; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; font-weight: bold; margin-right: 0.75rem;">2</span>
              <span style="font-weight: 600;">PASSO 2: Execução Prática</span>
            </div>
            <h3 style="color: #1e293b; font-family: 'Georgia'; font-size: 1.5rem; margin-bottom: 1rem;">⚡ Colocando a Mão na Massa</h3>
            <p style="font-size: 1.1rem; line-height: 1.7; color: #374151; text-align: justify; margin-bottom: 1rem;">
              Agora vem a parte prática! Siga cada sub-passo cuidadosamente e <em style="color: #10b981;">não tenha pressa</em>. A qualidade do resultado depende da atenção aos detalhes nesta etapa.
            </p>
            <ol style="font-size: 1rem; line-height: 1.6; color: #374151; padding-left: 1.5rem;">
              <li style="margin-bottom: 0.5rem;">Execute [ação específica A]</li>
              <li style="margin-bottom: 0.5rem;">Verifique se [condição B] está satisfeita</li>
              <li style="margin-bottom: 0.5rem;">Ajuste [parâmetro C] conforme necessário</li>
            </ol>
          </div>

          <!-- Step 3 -->
          <div style="background: white; border-radius: 12px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; border-radius: 25px; margin-bottom: 1.5rem;">
              <span style="background: white; color: #8b5cf6; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; font-weight: bold; margin-right: 0.75rem;">3</span>
              <span style="font-weight: 600;">PASSO 3: Otimização & Testes</span>
            </div>
            <h3 style="color: #1e293b; font-family: 'Georgia'; font-size: 1.5rem; margin-bottom: 1rem;">🔍 Refinando os Resultados</h3>
            <p style="font-size: 1.1rem; line-height: 1.7; color: #374151; text-align: justify; margin-bottom: 1rem;">
              O último passo é crucial: <strong style="color: #8b5cf6;">teste e otimize</strong> seu trabalho. Esta etapa separa os resultados medianos dos excepcionais.
            </p>
          </div>

          <!-- Success Section -->
          <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 2.5rem; border-radius: 16px; text-align: center;">
            <div style="background: #fbbf24; color: #1e293b; width: 4rem; height: 4rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 2rem; margin-bottom: 1rem;">🎉</div>
            <h2 style="color: #f1f5f9; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 1rem;">Parabéns! Missão Cumprida!</h2>
            <p style="font-size: 1.2rem; line-height: 1.6; margin-bottom: 1.5rem; color: #e2e8f0;">
              Você dominou com sucesso <strong style="color: #fbbf24;">[sua nova skill]</strong>! 
              Agora você possui as ferramentas e conhecimentos para aplicar isso em projetos reais.
            </p>
            <div style="background: rgba(251, 191, 36, 0.2); border: 1px solid rgba(251, 191, 36, 0.4); border-radius: 8px; padding: 1rem; margin-top: 1.5rem;">
              <p style="margin: 0; font-size: 1rem; color: #fbbf24;">
                <strong>🚀 Próximo Nível:</strong> Que tal compartilhar seu aprendizado com outros ou explorar técnicas mais avançadas?
              </p>
            </div>
          </div>

        </div>
      `,
      preview: '📚'
    },
    {
      id: 'proposal',
      title: 'Proposta',
      description: 'Template para propostas comerciais ou projetos',
      content: `
        <div style="max-width: 900px; margin: 0 auto; font-family: 'Inter'; background: white;">
          
          <!-- Premium Header -->
          <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 3rem 2rem; border-radius: 16px; text-align: center; margin-bottom: 2rem; position: relative; overflow: hidden;">
            <div style="position: absolute; top: -50%; right: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%); z-index: 0;"></div>
            <div style="position: relative; z-index: 1;">
              <div style="background: rgba(59, 130, 246, 0.2); color: #dbeafe; display: inline-block; padding: 0.5rem 1.5rem; border-radius: 25px; font-size: 0.875rem; font-weight: 600; margin-bottom: 1.5rem; border: 1px solid rgba(59, 130, 246, 0.3);">
                💼 PROPOSTA COMERCIAL
              </div>
              <h1 style="font-family: 'Georgia'; font-size: 2.8rem; margin-bottom: 1rem; font-weight: bold; line-height: 1.1;">
                🎯 [Nome do Projeto]
              </h1>
              <p style="font-size: 1.3rem; color: #cbd5e1; font-weight: 300; margin: 0;">
                Transformando ideias em resultados excepcionais
              </p>
            </div>
          </div>

          <!-- Client Info Card -->
          <div style="background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border: 1px solid #e2e8f0; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
              <div>
                <h3 style="color: #1e40af; font-family: 'Georgia'; font-size: 1.3rem; margin-bottom: 1rem; display: flex; align-items: center;">
                  <span style="background: #3b82f6; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.9rem; margin-right: 0.75rem;">👤</span>
                  Para
                </h3>
                <p style="margin: 0.5rem 0; color: #475569; font-size: 1.1rem;"><strong>[Cliente/Empresa]</strong></p>
                <p style="margin: 0.5rem 0; color: #64748b; font-size: 0.95rem;">Endereço: [Endereço completo]</p>
                <p style="margin: 0.5rem 0; color: #64748b; font-size: 0.95rem;">Contato: [telefone/email]</p>
              </div>
              <div>
                <h3 style="color: #059669; font-family: 'Georgia'; font-size: 1.3rem; margin-bottom: 1rem; display: flex; align-items: center;">
                  <span style="background: #10b981; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.9rem; margin-right: 0.75rem;">🏢</span>
                  De
                </h3>
                <p style="margin: 0.5rem 0; color: #475569; font-size: 1.1rem;"><strong>[Seu Nome/Empresa]</strong></p>
                <p style="margin: 0.5rem 0; color: #64748b; font-size: 0.95rem;">Data: <strong>${new Date().toLocaleDateString('pt-BR')}</strong></p>
                <p style="margin: 0.5rem 0; color: #64748b; font-size: 0.95rem;">Validade: 30 dias</p>
              </div>
            </div>
          </div>

          <!-- Executive Summary -->
          <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-left: 6px solid #10b981; border-radius: 12px; padding: 2rem; margin-bottom: 2rem;">
            <h2 style="color: #065f46; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
              <span style="background: #10b981; color: white; width: 2.5rem; height: 2.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-right: 1rem;">🔍</span>
              Visão Geral
            </h2>
            <p style="font-size: 1.2rem; line-height: 1.7; color: #374151; margin-bottom: 1rem;">
              <strong style="color: #065f46;">Esta proposta apresenta uma solução estratégica</strong> desenvolvida especificamente para atender às necessidades únicas do seu negócio. Nossa abordagem combina <em style="color: #10b981;">inovação tecnológica com experiência comprovada</em> para entregar resultados excepcionais.
            </p>
            <p style="font-size: 1.1rem; line-height: 1.7; color: #6b7280; margin: 0;">
              Estamos comprometidos em transformar seus desafios em oportunidades de crescimento sustentável e duradouro.
            </p>
          </div>

          <!-- Objectives -->
          <h2 style="color: #3b82f6; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">🎯</span>
            Objetivos Estratégicos
          </h2>
          <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1px solid #bfdbfe; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <ul style="font-size: 1.1rem; line-height: 1.8; color: #1e293b; padding-left: 1.5rem;">
              <li style="margin-bottom: 1rem;"><span style="background: #3b82f6; color: white; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; margin-right: 0.75rem;">1</span><strong style="color: #1e40af;">Objetivo Principal:</strong> [Descreva o objetivo principal do projeto]</li>
              <li style="margin-bottom: 1rem;"><span style="background: #3b82f6; color: white; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; margin-right: 0.75rem;">2</span><strong style="color: #1e40af;">Objetivos Secundários:</strong> [Liste os objetivos específicos a serem alcançados]</li>
              <li style="margin-bottom: 1rem;"><span style="background: #3b82f6; color: white; width: 1.5rem; height: 1.5rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; margin-right: 0.75rem;">3</span><strong style="color: #1e40af;">Métricas de Sucesso:</strong> [Defina como o sucesso será medido]</li>
            </ul>
          </div>

          <!-- Scope -->
          <h2 style="color: #dc2626; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">📋</span>
            Escopo do Trabalho
          </h2>
          <div style="background: linear-gradient(135deg, #fef2f2 0%, #fecaca 30%); border: 1px solid #fca5a5; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <p style="font-size: 1.1rem; line-height: 1.7; color: #7f1d1d; margin-bottom: 1.5rem;">
              <strong>Detalhamento completo do que será entregue:</strong>
            </p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
              <div>
                <h4 style="color: #991b1b; margin-bottom: 1rem; font-size: 1.2rem;">✅ Entregas Principais:</h4>
                <ul style="font-size: 1rem; line-height: 1.6; color: #7f1d1d; padding-left: 1.5rem;">
                  <li style="margin-bottom: 0.5rem;">Análise e planejamento detalhado</li>
                  <li style="margin-bottom: 0.5rem;">Desenvolvimento/Implementação</li>
                  <li style="margin-bottom: 0.5rem;">Testes e validação</li>
                  <li style="margin-bottom: 0.5rem;">Documentação completa</li>
                </ul>
              </div>
              <div>
                <h4 style="color: #991b1b; margin-bottom: 1rem; font-size: 1.2rem;">🎁 Benefícios Inclusos:</h4>
                <ul style="font-size: 1rem; line-height: 1.6; color: #7f1d1d; padding-left: 1.5rem;">
                  <li style="margin-bottom: 0.5rem;">Suporte técnico especializado</li>
                  <li style="margin-bottom: 0.5rem;">Treinamento da equipe</li>
                  <li style="margin-bottom: 0.5rem;">Garantia de qualidade</li>
                  <li style="margin-bottom: 0.5rem;">Acompanhamento pós-entrega</li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Timeline -->
          <h2 style="color: #7c3aed; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">⏰</span>
            Cronograma de Execução
          </h2>
          <div style="background: linear-gradient(135deg, #faf5ff 0%, #e9d5ff 30%); border: 1px solid #d8b4fe; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <p style="font-size: 1.1rem; line-height: 1.7; color: #581c87; margin-bottom: 1.5rem;">
              <strong>Timeline estimado para execução completa do projeto:</strong>
            </p>
            <div style="background: rgba(124, 58, 237, 0.1); border-radius: 12px; padding: 1.5rem;">
              <p style="color: #374151; font-size: 1rem; line-height: 1.6; margin: 0;">
                📅 <strong style="color: #7c3aed;">Duração Total:</strong> [X semanas/meses]<br>
                🚀 <strong style="color: #7c3aed;">Início Previsto:</strong> [Data de início]<br>
                🎯 <strong style="color: #7c3aed;">Entrega Final:</strong> [Data de conclusão]<br>
                ⚡ <strong style="color: #7c3aed;">Marcos Principais:</strong> [Listar principais entregas intermediárias]
              </p>
            </div>
          </div>

          <!-- Investment -->
          <div style="background: linear-gradient(135deg, #1f2937 0%, #374151 100%); color: white; padding: 3rem; border-radius: 16px; margin-top: 3rem; position: relative; overflow: hidden;">
            <div style="position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(234, 88, 12, 0.1) 0%, transparent 70%); z-index: 0;"></div>
            <div style="position: relative; z-index: 1;">
              <h2 style="color: #fbbf24; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 2rem; display: flex; align-items: center;">
                <span style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); color: #1f2937; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">💰</span>
                Investimento
              </h2>
              
              <div style="text-align: center; margin-bottom: 2rem;">
                <p style="font-size: 1.2rem; color: #d1d5db; margin-bottom: 1rem;">Valor do Investimento:</p>
                <div style="background: rgba(251, 191, 36, 0.1); border: 2px solid #fbbf24; border-radius: 16px; padding: 2rem; display: inline-block;">
                  <p style="font-family: 'Georgia'; font-size: 3rem; color: #fbbf24; margin: 0; font-weight: bold;">[Valor Total]</p>
                  <p style="color: #9ca3af; font-size: 1rem; margin: 0.5rem 0 0 0;">*Consulte condições especiais de pagamento</p>
                </div>
              </div>

              <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 1.5rem;">
                <h3 style="color: #34d399; margin-bottom: 1rem; font-size: 1.2rem;">💳 Condições de Pagamento</h3>
                <p style="color: #d1d5db; font-size: 1rem; line-height: 1.6; margin: 0;">
                  [Descreva as formas de pagamento aceitas, parcelamento, descontos para pagamento à vista, etc.]
                </p>
              </div>
            </div>
          </div>

          <!-- Next Steps -->
          <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 2px solid #10b981; border-radius: 16px; padding: 2rem; margin-top: 2rem;">
            <h2 style="color: #065f46; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
              <span style="background: #10b981; color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">🚀</span>
              Próximos Passos
            </h2>
            <div style="display: grid; gap: 1rem;">
              <div style="display: flex; align-items: center; padding: 1rem; background: rgba(16, 185, 129, 0.1); border-radius: 12px; border-left: 4px solid #10b981;">
                <span style="background: #10b981; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">1</span>
                <p style="margin: 0; color: #374151; font-size: 1rem;">Análise e aprovação desta proposta</p>
              </div>
              <div style="display: flex; align-items: center; padding: 1rem; background: rgba(16, 185, 129, 0.1); border-radius: 12px; border-left: 4px solid #10b981;">
                <span style="background: #10b981; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">2</span>
                <p style="margin: 0; color: #374151; font-size: 1rem;">Assinatura do contrato e definição de detalhes</p>
              </div>
              <div style="display: flex; align-items: center; padding: 1rem; background: rgba(16, 185, 129, 0.1); border-radius: 12px; border-left: 4px solid #10b981;">
                <span style="background: #10b981; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">3</span>
                <p style="margin: 0; color: #374151; font-size: 1rem;">Início imediato do projeto conforme cronograma</p>
              </div>
            </div>
            
            <div style="text-align: center; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid #a7f3d0;">
              <p style="color: #065f46; font-size: 1.1rem; margin-bottom: 1rem;">
                <strong>Estamos prontos para começar! Entre em contato:</strong>
              </p>
              <div style="background: #10b981; color: white; display: inline-block; padding: 1rem 2rem; border-radius: 12px; font-size: 1rem; font-weight: 600;">
                📞 [Telefone] | 📧 [Email] | 💬 [WhatsApp/Telegram]
              </div>
            </div>
          </div>
        </div>
      `,
      preview: '💼'
    },
    {
      id: 'meeting',
      title: 'Ata de Reunião',
      description: 'Template para registrar reuniões',
      content: `
        <div style="max-width: 900px; margin: 0 auto; font-family: 'Inter'; background: white;">
          
          <!-- Modern Header -->
          <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: white; padding: 2.5rem 2rem; border-radius: 16px; text-align: center; margin-bottom: 2rem; position: relative; overflow: hidden;">
            <div style="position: absolute; top: -50%; right: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%); z-index: 0;"></div>
            <div style="position: relative; z-index: 1;">
              <div style="background: rgba(16, 185, 129, 0.2); color: #d1fae5; display: inline-block; padding: 0.5rem 1.5rem; border-radius: 25px; font-size: 0.875rem; font-weight: 600; margin-bottom: 1.5rem; border: 1px solid rgba(16, 185, 129, 0.3);">
                📋 ATA OFICIAL
              </div>
              <h1 style="font-family: 'Georgia'; font-size: 2.5rem; margin-bottom: 1rem; font-weight: bold; line-height: 1.1;">
                📝 Ata de Reunião
              </h1>
              <p style="font-size: 1.1rem; color: #cbd5e1; font-weight: 300; margin: 0;">
                Registro oficial e detalhado da reunião
              </p>
            </div>
          </div>

          <!-- Meeting Info Header -->
          <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 1px solid #bae6fd; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.5rem;">
              <div style="text-align: center;">
                <div style="background: #0ea5e9; color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-bottom: 0.75rem;">📅</div>
                <h3 style="color: #0c4a6e; font-size: 1rem; margin-bottom: 0.5rem; font-weight: 600;">DATA</h3>
                <p style="color: #0369a1; font-size: 1.1rem; margin: 0; font-weight: 500;">${new Date().toLocaleDateString('pt-BR')}</p>
              </div>
              <div style="text-align: center;">
                <div style="background: #7c3aed; color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-bottom: 0.75rem;">⏰</div>
                <h3 style="color: #581c87; font-size: 1rem; margin-bottom: 0.5rem; font-weight: 600;">HORÁRIO</h3>
                <p style="color: #7c3aed; font-size: 1.1rem; margin: 0; font-weight: 500;">[Início] - [Fim]</p>
              </div>
              <div style="text-align: center;">
                <div style="background: #dc2626; color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; margin-bottom: 0.75rem;">📍</div>
                <h3 style="color: #991b1b; font-size: 1rem; margin-bottom: 0.5rem; font-weight: 600;">LOCAL/PLATAFORMA</h3>
                <p style="color: #dc2626; font-size: 1.1rem; margin: 0; font-weight: 500;">[Local ou ferramenta]</p>
              </div>
            </div>
          </div>

          <!-- Participants Section -->
          <div style="margin-bottom: 2.5rem;">
            <h2 style="color: #059669; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
              <span style="background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">👥</span>
              Participantes
            </h2>
            <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 1px solid #a7f3d0; border-radius: 16px; padding: 2rem;">
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                <div style="background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10b981; border-radius: 8px; padding: 1rem;">
                  <p style="margin: 0; color: #065f46; font-weight: 600;">[Nome 1]</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;">[Função/Departamento]</p>
                </div>
                <div style="background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10b981; border-radius: 8px; padding: 1rem;">
                  <p style="margin: 0; color: #065f46; font-weight: 600;">[Nome 2]</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;">[Função/Departamento]</p>
                </div>
                <div style="background: rgba(16, 185, 129, 0.1); border-left: 4px solid #10b981; border-radius: 8px; padding: 1rem;">
                  <p style="margin: 0; color: #065f46; font-weight: 600;">[Nome 3]</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;">[Função/Departamento]</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Agenda Section -->
          <h2 style="color: #3b82f6; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">📋</span>
            Pauta da Reunião
          </h2>
          <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 1px solid #bfdbfe; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <ol style="font-size: 1.1rem; line-height: 1.8; color: #1e293b; padding-left: 1.5rem;">
              <li style="margin-bottom: 1rem; padding: 0.75rem; background: rgba(59, 130, 246, 0.1); border-radius: 8px; border-left: 4px solid #3b82f6;">
                <strong style="color: #1e40af;">Item da pauta 1:</strong> [Descreva o primeiro tópico a ser discutido]
              </li>
              <li style="margin-bottom: 1rem; padding: 0.75rem; background: rgba(59, 130, 246, 0.1); border-radius: 8px; border-left: 4px solid #3b82f6;">
                <strong style="color: #1e40af;">Item da pauta 2:</strong> [Descreva o segundo tópico]
              </li>
              <li style="margin-bottom: 1rem; padding: 0.75rem; background: rgba(59, 130, 246, 0.1); border-radius: 8px; border-left: 4px solid #3b82f6;">
                <strong style="color: #1e40af;">Item da pauta 3:</strong> [Descreva o terceiro tópico]
              </li>
            </ol>
          </div>

          <!-- Discussions Section -->
          <h2 style="color: #dc2626; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">💬</span>
            Discussões e Decisões
          </h2>
          <div style="background: linear-gradient(135deg, #fef2f2 0%, #fecaca 30%); border: 1px solid #fca5a5; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <div style="background: rgba(220, 38, 38, 0.1); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #dc2626;">
              <h4 style="color: #991b1b; margin-bottom: 1rem; font-size: 1.2rem;">📝 Resumo das Principais Discussões:</h4>
              <p style="font-size: 1.1rem; line-height: 1.7; color: #7f1d1d; margin-bottom: 1rem;">
                [Descreva os pontos principais que foram discutidos durante a reunião, incluindo diferentes perspectivas apresentadas pelos participantes]
              </p>
              
              <h4 style="color: #991b1b; margin: 1.5rem 0 1rem 0; font-size: 1.2rem;">✅ Decisões Tomadas:</h4>
              <ul style="font-size: 1rem; line-height: 1.6; color: #7f1d1d; padding-left: 1.5rem;">
                <li style="margin-bottom: 0.75rem;">Decisão 1: [Descreva a decisão e sua justificativa]</li>
                <li style="margin-bottom: 0.75rem;">Decisão 2: [Descreva a decisão e sua justificativa]</li>
                <li style="margin-bottom: 0.75rem;">Decisão 3: [Descreva a decisão e sua justificativa]</li>
              </ul>
            </div>
          </div>

          <!-- Action Items Section -->
          <h2 style="color: #7c3aed; font-family: 'Georgia'; font-size: 2rem; margin-top: 3rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
            <span style="background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%); color: white; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">⚡</span>
            Ações Definidas
          </h2>
          <div style="background: linear-gradient(135deg, #faf5ff 0%, #e9d5ff 30%); border: 1px solid #d8b4fe; border-radius: 16px; padding: 2rem; margin-bottom: 2rem;">
            <div style="display: grid; gap: 1rem;">
              <div style="display: flex; align-items: center; padding: 1.25rem; background: rgba(124, 58, 237, 0.1); border-radius: 12px; border-left: 4px solid #7c3aed;">
                <span style="background: #7c3aed; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">1</span>
                <div style="flex: 1;">
                  <p style="margin: 0; color: #581c87; font-weight: 600; font-size: 1rem;"><strong>[Responsável 1]:</strong> Ação específica a ser executada</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;"><em>📅 Prazo: [Data limite]</em> • <span style="background: #dcfce7; color: #166534; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem;">🔴 Alta Prioridade</span></p>
                </div>
              </div>
              <div style="display: flex; align-items: center; padding: 1.25rem; background: rgba(124, 58, 237, 0.1); border-radius: 12px; border-left: 4px solid #7c3aed;">
                <span style="background: #7c3aed; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">2</span>
                <div style="flex: 1;">
                  <p style="margin: 0; color: #581c87; font-weight: 600; font-size: 1rem;"><strong>[Responsável 2]:</strong> Ação específica a ser executada</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;"><em>📅 Prazo: [Data limite]</em> • <span style="background: #fef3c7; color: #92400e; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem;">🟡 Média Prioridade</span></p>
                </div>
              </div>
              <div style="display: flex; align-items: center; padding: 1.25rem; background: rgba(124, 58, 237, 0.1); border-radius: 12px; border-left: 4px solid #7c3aed;">
                <span style="background: #7c3aed; color: white; width: 2rem; height: 2rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.875rem; margin-right: 1rem; font-weight: bold;">3</span>
                <div style="flex: 1;">
                  <p style="margin: 0; color: #581c87; font-weight: 600; font-size: 1rem;"><strong>[Responsável 3]:</strong> Ação específica a ser executada</p>
                  <p style="margin: 0.25rem 0 0 0; color: #6b7280; font-size: 0.9rem;"><em>📅 Prazo: [Data limite]</em> • <span style="background: #e0f2fe; color: #0369a1; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem;">🔵 Baixa Prioridade</span></p>
                </div>
              </div>
            </div>
          </div>

          <!-- Next Meeting Section -->
          <div style="background: linear-gradient(135deg, #1f2937 0%, #374151 100%); color: white; padding: 2.5rem; border-radius: 16px; margin-top: 3rem; position: relative; overflow: hidden;">
            <div style="position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%); z-index: 0;"></div>
            <div style="position: relative; z-index: 1;">
              <h2 style="color: #34d399; font-family: 'Georgia'; font-size: 2rem; margin-bottom: 1.5rem; display: flex; align-items: center;">
                <span style="background: linear-gradient(135deg, #34d399 0%, #10b981 100%); color: #1f2937; width: 3rem; height: 3rem; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1rem;">📅</span>
                Próxima Reunião
              </h2>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 1.5rem;">
                  <h3 style="color: #6ee7b7; margin-bottom: 1rem; font-size: 1.2rem;">🗓️ Agendamento</h3>
                  <p style="color: #d1d5db; font-size: 1.1rem; line-height: 1.6; margin: 0;">
                    <strong style="color: #34d399;">📅 Data:</strong> [Data da próxima reunião]<br>
                    <strong style="color: #34d399;">⏰ Horário:</strong> [Horário proposto]<br>
                    <strong style="color: #34d399;">📍 Local:</strong> [Local ou plataforma]
                  </p>
                </div>
                <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 12px; padding: 1.5rem;">
                  <h3 style="color: #93c5fd; margin-bottom: 1rem; font-size: 1.2rem;">📋 Pauta Prévia</h3>
                  <ul style="color: #d1d5db; font-size: 0.95rem; line-height: 1.6; padding-left: 1rem;">
                    <li>[Tópico 1 para próxima reunião]</li>
                    <li>[Tópico 2 para próxima reunião]</li>
                    <li>[Follow-up das ações definidas]</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div style="text-align: center; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 0.9rem; margin: 0;">
              Ata elaborada por: <strong>[Nome do responsável]</strong> | Data: ${new Date().toLocaleDateString('pt-BR')} | Versão: 1.0
            </p>
          </div>
        </div>
      `,
      preview: '📝'
    }
  ];

  // Handlers básicos
  const handleNewDocument = () => {
    const newDoc: DocumentData = {
      // ID será gerado automaticamente pelo PostgreSQL
      title: 'Novo Documento',
      content: '<h1>Novo Documento</h1><p>Comece a escrever aqui...</p>',
      description: '',
      tags: [],
      is_public: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      template_id: 'blank',
      folder_id: currentFolderId // Documentos novos ficam na pasta atual ou raiz
    };

    setCurrentDocument(newDoc);
    setTitle(newDoc.title);
    
    // Atualizar conteúdo do editor Tiptap
    if (editor) {
      setTimeout(() => {
        editor.commands.setContent(newDoc.content);
      }, 100);
    }
    
    setIsEditing(true);
  };

  const handleApplyTemplate = (template: typeof documentTemplates[0]) => {
    const newDoc: DocumentData = {
      // ID será gerado automaticamente pelo PostgreSQL
      title: template.title,
      content: template.content.trim(),
      description: template.description,
      tags: [],
      is_public: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      template_id: template.id
    };
    
    setCurrentDocument(newDoc);
    setTitle(newDoc.title);
    
    // Atualizar conteúdo do editor Tiptap
    if (editor) {
      setTimeout(() => {
        editor.commands.setContent(newDoc.content);
      }, 100);
    }
    
    setIsEditing(true);
    setShowTemplates(false);
  };

  const handleSave = async () => {
    if (!currentDocument || !editor) return;
    
    setSaving(true);
    try {
      // Obter conteúdo HTML do editor
      const htmlContent = editor.getHTML();
      
      // Calcular estatísticas do texto
      const stats = HtmlDocumentService.calculateTextStats(htmlContent);
      
      // Preparar dados para salvar
      const documentToSave = {
        ...currentDocument,
        title,
        content: htmlContent,
        word_count: stats.wordCount,
        character_count: stats.characterCount,
        reading_time_minutes: stats.readingTimeMinutes
      };
      
      // Salvar no Supabase
      const result = await HtmlDocumentService.saveDocument(documentToSave);
      
      if (result.success && result.document) {
        setCurrentDocument(result.document);
        
        // Atualizar lista local
        setDocuments(prev => {
          const existing = prev.find(d => d.id === result.document!.id);
          if (existing) {
            return prev.map(d => d.id === result.document!.id ? result.document! : d);
          } else {
            return [...prev, result.document!];
          }
        });
        
      } else {
        throw new Error(result.error || 'Erro ao salvar documento');
      }
      
    } catch (error) {
      console.error('❌ Erro ao salvar documento:', error);
      alert(`Erro ao salvar documento: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!currentDocument || !editor) return;
    
    try {
      // Primeiro salvar o documento com o conteúdo atual
      await handleSave();
      
      // Depois publicar
      if (currentDocument.id) {
        const result = await HtmlDocumentService.publishDocument(currentDocument.id);
        
        if (result.success && result.document) {
          setCurrentDocument(result.document);
          
          // Atualizar lista local
          setDocuments(prev => 
            prev.map(d => d.id === result.document!.id ? result.document! : d)
          );
          
          // ⭐ NOVO: Integrar com Publisher via useAppState
          if (onPublishDocument) {
            onPublishDocument(result.document);
          }
          
          alert('✅ Documento publicado com sucesso! Verifique a aba Publisher.');
        } else {
          throw new Error(result.error || 'Erro ao publicar documento');
        }
      }
      
    } catch (error) {
      console.error('❌ Erro ao publicar documento:', error);
      alert(`Erro ao publicar documento: ${error instanceof Error ? error.message : 'Tente novamente.'}`);
    }
  };

  // Handlers de mídia
  const handleImageUpload = () => {
    imageInputRef.current?.click();
  };

  const handleVideoUpload = () => {
    videoInputRef.current?.click();
  };

  const handleImageFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem.');
      return;
    }

    setIsUploadingImage(true);
    setUploadProgress(0);

    try {
      // Simular progresso de upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Usar o nodeId do documento atual ou gerar um UUID válido
      const documentId = currentDocument?.id || HtmlDocumentService.generateDocumentId();
      const result = await ImageOperations.uploadImage(file, documentId);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.imageUrl) {
        
        // Inserir imagem melhorada no editor com URL permanente do Supabase
        const insertResult = editor.chain().focus().setEnhancedImage({ 
          src: result.imageUrl,
          alt: file.name,
          caption: '',
          align: 'center',
          borderRadius: 8,
          shadow: false,
          opacity: 100
        }).run();
        
        
        // Forçar atualização do editor após inserção
        setTimeout(() => {
          editor.commands.focus();
        }, 100);
        
        // Limpar progresso após um breve delay
        setTimeout(() => {
          setIsUploadingImage(false);
          setUploadProgress(0);
        }, 1500);
      } else {
        throw new Error(result.error || 'Erro no upload da imagem');
      }

    } catch (error) {
      console.error('❌ Erro no upload de imagem:', error);
      alert(`Erro no upload da imagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      setIsUploadingImage(false);
      setUploadProgress(0);
    }

    // Reset do input
    event.target.value = '';
  };

  const handleVideoFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    if (!file.type.startsWith('video/')) {
      alert('Por favor, selecione apenas arquivos de vídeo.');
      return;
    }

    setIsUploadingVideo(true);
    setUploadProgress(0);

    try {
      // Simular progresso de upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Usar o nodeId do documento atual ou gerar um UUID válido
      const documentId = currentDocument?.id || HtmlDocumentService.generateDocumentId();
      const result = await VideoOperations.uploadVideo(file, documentId);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.videoUrl) {
        
        // Inserir vídeo melhorado usando a extensão customizada
        const insertResult = editor.chain().focus().setEnhancedVideo({
          src: result.videoUrl,
          type: file.type,
          caption: '',
          align: 'center',
          borderRadius: 8,
          shadow: false,
          controls: true,
          autoplay: false,
          loop: false,
          muted: false
        }).run();
        
        
        // Forçar atualização do editor após inserção
        setTimeout(() => {
          editor.commands.focus();
        }, 100);
        
        // Limpar progresso após um breve delay
        setTimeout(() => {
          setIsUploadingVideo(false);
          setUploadProgress(0);
        }, 1000);
      } else {
        throw new Error(result.error || 'Erro no upload do vídeo');
      }

    } catch (error) {
      console.error('❌ Erro no upload de vídeo:', error);
      alert(`Erro no upload do vídeo: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
      setIsUploadingVideo(false);
      setUploadProgress(0);
    }

    // Reset do input
    event.target.value = '';
  };

  // Handlers da IA
  const handleAIAssistance = async (type: 'improve' | 'continue' | 'grammar' | 'custom') => {
    if (!editor || isProcessingAI) return;

    setIsProcessingAI(true);
    try {
      // Obter texto selecionado ou todo o conteúdo
      const selectedText = editor.view.state.doc.textBetween(
        editor.view.state.selection.from, 
        editor.view.state.selection.to
      );
      
      const contentToProcess = selectedText || editor.getText();
      
      if (!contentToProcess.trim()) {
        alert('Não há conteúdo para processar. Escreva algo primeiro.');
        return;
      }

      // Preparar prompt baseado no tipo
      let prompt = '';
      switch (type) {
        case 'improve':
          prompt = `Melhore o seguinte texto, tornando-o mais claro, envolvente e profissional, mantendo o significado original:\n\n${contentToProcess}`;
          break;
        case 'continue':
          prompt = `Continue escrevendo o seguinte texto de forma natural e coerente:\n\n${contentToProcess}`;
          break;
        case 'grammar':
          prompt = `Corrija apenas os erros gramaticais, ortográficos e de pontuação no seguinte texto:\n\n${contentToProcess}`;
          break;
        case 'custom':
          if (!customPrompt.trim()) {
            alert('Digite uma instrução personalizada primeiro.');
            return;
          }
          prompt = `${customPrompt}\n\nTexto:\n${contentToProcess}`;
          break;
      }

      // ✅ Integração real com API Deepseek

      // Verificar se Deepseek está configurado
      if (!DeepseekTextService.isConfigured()) {
        alert('⚠️ API Deepseek não configurada. Verifique a variável VITE_DEEPSEEK_API_KEY no arquivo .env');
        return;
      }

      // Processar com Deepseek baseado no tipo
      let result;
      switch (type) {
        case 'improve':
          result = await DeepseekTextService.improveText(contentToProcess);
          break;
        case 'continue':
          result = await DeepseekTextService.continueText(contentToProcess);
          break;
        case 'grammar':
          result = await DeepseekTextService.correctGrammar(contentToProcess);
          break;
        case 'custom':
          result = await DeepseekTextService.customProcessing(contentToProcess, customPrompt);
          break;
      }

      if (result.success && result.content) {
        // Aplicar resultado da IA
        if (selectedText) {
          // Há texto selecionado - trabalhar apenas com a seleção
          if (type === 'improve' || type === 'grammar' || type === 'custom') {
            // Substituir texto selecionado
            editor.chain().focus().deleteSelection().insertContent(result.content).run();
          } else if (type === 'continue') {
            // Para continuar escrevendo, adicionar após a seleção
            editor.chain().focus().setTextSelection(editor.view.state.selection.to).insertContent(' ' + result.content).run();
          }
        } else {
          // Sem seleção - verificar se documento tem mídia para preservar
          const currentHTML = editor.getHTML();
          const hasMedia = currentHTML.includes('<img') || currentHTML.includes('<video') || currentHTML.includes('<iframe');
          
          if (type === 'continue') {
            // Para continuar escrevendo, sempre adicionar no final
            const endPosition = editor.view.state.doc.content.size;
            editor.chain().focus().setTextSelection(endPosition).insertContent(' ' + result.content).run();
          } else if (hasMedia) {
            // Documento tem mídia - avisar usuário para selecionar texto específico
            alert('⚠️ Seu documento contém imagens ou vídeos. Para preservá-los, selecione apenas o texto que deseja melhorar/corrigir antes de usar a IA.');
            return;
          } else {
            // Documento é apenas texto - pode substituir tudo
            editor.chain().focus().setContent(result.content).run();
          }
        }
        
        
        // Limpar prompt personalizado após uso
        if (type === 'custom') {
          setCustomPrompt('');
        }
      } else {
        throw new Error(result.error || 'Erro desconhecido na API Deepseek');
      }
      
    } catch (error) {
      console.error('Erro na assistência IA:', error);
      alert('Erro ao processar solicitação da IA. Tente novamente.');
    } finally {
      setIsProcessingAI(false);
    }
  };

  // Renderização principal
  if (!isEditing && !currentDocument) {
    return (
      <>
        <div className="flex-1 bg-gray-50 p-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">HtmlDocument Studio</h1>
                <p className="text-gray-600 mt-2">Crie documentos HTML ricos e interativos</p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleNewDocument}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  <FileText size={20} />
                  Documento em Branco
                </button>

                <button
                  onClick={() => setShowTemplates(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                >
                  📋 Templates
                </button>

                <button
                  onClick={() => setShowCreateFolderModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  <FolderPlus size={20} />
                  Nova Pasta
                </button>

              </div>
            </div>

            {/* Lista de documentos */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              {error && (
                <div className="p-4 bg-red-50 border-l-4 border-red-400 mb-4">
                  <div className="flex">
                    <div className="ml-3">
                      <p className="text-sm text-red-700">{error}</p>
                      <button 
                        onClick={loadUserDocuments}
                        className="mt-2 text-sm text-red-600 hover:text-red-500 underline"
                      >
                        Tentar novamente
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {isLoadingDocuments ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Carregando seus documentos...</p>
                </div>
              ) : documents.length === 0 && folders.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-gray-400 mb-4">
                    <FileText size={64} className="mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">Nenhum documento ainda</h3>
                  <p className="text-gray-500">Comece criando seu primeiro documento HTML interativo usando os botões acima</p>
                </div>
              ) : (
                <div className="p-6">
                  {/* Navegação por pastas */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {currentFolderId ? (
                          <button
                            onClick={() => handleSelectFolder(null)}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-500 text-sm"
                          >
                            <ArrowLeft size={16} />
                            Voltar para raiz
                          </button>
                        ) : null}
                        <h3 className="text-lg font-semibold text-gray-900">
                          {currentFolderName} ({documents.length} documentos)
                        </h3>
                      </div>
                      <button
                        onClick={() => loadUserDocuments()}
                        className="text-sm text-blue-600 hover:text-blue-500"
                      >
                        🔄 Atualizar
                      </button>
                    </div>

                    {/* Lista de pastas (apenas quando na raiz) */}
                    {!currentFolderId && folders.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Folder size={16} />
                          Pastas ({folders.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                          {folders.map((folder) => (
                            <div
                              key={folder.id}
                              className="border border-gray-200 rounded-lg p-3 hover:border-blue-400 hover:shadow-md transition-all relative group"
                            >
                              <div
                                className="cursor-pointer flex items-center gap-2"
                                onClick={() => handleSelectFolder(folder)}
                              >
                                <FolderOpen size={20} className="text-blue-600" />
                                <div>
                                  <h5 className="font-medium text-gray-900">{folder.name}</h5>
                                  <p className="text-sm text-gray-500">
                                    {folder.document_count || 0} documentos
                                  </p>
                                </div>
                              </div>

                              {/* Menu de ações da pasta */}
                              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Menu as="div" className="relative">
                                  <Menu.Button
                                    className="p-1 text-gray-400 hover:text-gray-600 rounded"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <MoreVertical size={16} />
                                  </Menu.Button>
                                  <Transition
                                    as={Fragment}
                                    enter="transition ease-out duration-100"
                                    enterFrom="transform opacity-0 scale-95"
                                    enterTo="transform opacity-100 scale-100"
                                    leave="transition ease-in duration-75"
                                    leaveFrom="transform opacity-100 scale-100"
                                    leaveTo="transform opacity-0 scale-95"
                                  >
                                    <Menu.Items className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                      <div className="py-1">
                                        <Menu.Item>
                                          {({ active }) => (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedFolderForRename(folder);
                                                setNewFolderName(folder.name);
                                                setShowRenameFolderModal(true);
                                              }}
                                              className={`${active ? 'bg-gray-100' : ''} flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 text-left`}
                                            >
                                              <Edit3 size={16} />
                                              Renomear
                                            </button>
                                          )}
                                        </Menu.Item>
                                        <Menu.Item>
                                          {({ active }) => (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteFolder(folder);
                                              }}
                                              className={`${active ? 'bg-red-50' : ''} flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 text-left`}
                                            >
                                              <Trash2 size={16} />
                                              Deletar
                                            </button>
                                          )}
                                        </Menu.Item>
                                      </div>
                                    </Menu.Items>
                                  </Transition>
                                </Menu>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Separador entre pastas e documentos */}
                    {!currentFolderId && folders.length > 0 && documents.length > 0 && (
                      <div className="border-t border-gray-200 mb-4"></div>
                    )}

                    {/* Cabeçalho dos documentos */}
                    {documents.length > 0 && (
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <FileText size={16} />
                        Documentos ({documents.length})
                      </h4>
                    )}
                  </div>
                  
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                    gap: '24px'
                  }}>
                    {documents.map((doc) => (
                      <HtmlDocumentCard
                        key={doc.id}
                        document={convertToPublishedDocument(doc)}
                        isSaving={false}
                        saveResult={undefined}
                        supabaseConnected={true}
                        onView={(document) => handleViewDocument(doc)}
                        onEdit={(documentId) => {
                          setCurrentDocument(doc);
                          setTitle(doc.title);
                          if (editor) {
                            setTimeout(() => {
                              editor.commands.setContent(doc.content);
                            }, 100);
                          }
                          setIsEditing(true);
                        }}
                        onShare={(document) => handleShareDocument(doc)}
                        onClone={(document) => handleCloneDocument(doc)}
                        onSaveToSupabase={handleSaveDocumentToSupabase}
                        onDeleteSupabase={handleDeleteDocumentFromSupabase}
                        allDocuments={documents.map(convertToPublishedDocument)}
                        isHighlighted={false}
                        availableFolders={createFolderDropdownOptions(folders)}
                        onMoveToFolder={async (docId, folderId) => {
                          await handleMoveDocument(docId, folderId);
                        }}
                        currentFolderId={doc.folder_id}
                      />
                    ))}
                  </div>
