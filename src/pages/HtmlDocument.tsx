// pages/HtmlDocument.tsx - Editor de Documentos HTML Ricos
import React, { useState, useRef, useEffect } from 'react';
import { Save, FileText, Image as ImageIcon, Video, Wand2, Upload, Eye, Download, Share2, Settings, Bold, Italic, Underline as UnderlineIcon, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify } from 'lucide-react';
import { ImageOperations } from '../services/FlowServiceFiles/imageOperations';
import { VideoOperations } from '../services/FlowServiceFiles/videoOperations';
import { HtmlDocumentService, type HtmlDocumentDetailed } from '../services/htmlDocumentService';
import { DeepseekTextService } from '../services/deepseekTextService';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Video as VideoExtension } from '../extensions/VideoExtension';

interface HtmlDocumentProps {
  onPublishDocument?: (document: HtmlDocumentDetailed) => void;
}

// Usar interface do serviço para consistência
type DocumentData = HtmlDocumentDetailed;

const HtmlDocument: React.FC<HtmlDocumentProps> = ({ onPublishDocument }) => {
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
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  
  // Estados de templates
  const [showTemplates, setShowTemplates] = useState(false);
  
  // Estados para upload de mídia
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Estados para controle de dados
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Configuração do Tiptap Editor
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Remover Link padrão para usar configuração customizada
        link: false,
      }),
      Placeholder.configure({
        placeholder: 'Comece a escrever seu documento...',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg shadow-sm',
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 underline hover:text-blue-800 cursor-pointer',
        },
      }),
      VideoExtension.configure({
        HTMLAttributes: {
          class: 'rounded-lg shadow-sm',
          controls: true,
          style: 'max-width: 100%; height: auto; margin: 1rem 0;'
        },
      }),
    ],
    content: '<h1>Novo Documento</h1><p>Comece a escrever aqui...</p>',
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[500px] p-4',
      },
    },
  });

  // Carregar documentos ao montar o componente
  useEffect(() => {
    loadUserDocuments();
  }, []);

  // Função para carregar documentos do usuário
  const loadUserDocuments = async () => {
    setIsLoadingDocuments(true);
    setError(null);
    
    try {
      const result = await HtmlDocumentService.loadUserDocuments();
      
      if (result.success && result.documents) {
        setDocuments(result.documents);
        console.log(`📁 ${result.documents.length} documentos carregados do banco`);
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

  // Templates básicos
  const documentTemplates = [
    {
      id: 'blank',
      title: 'Documento em Branco',
      description: 'Comece do zero com um documento vazio',
      content: '<h1>Novo Documento</h1><p>Comece a escrever aqui...</p>',
      preview: '📄'
    },
    {
      id: 'article',
      title: 'Artigo',
      description: 'Template para artigos e posts de blog',
      content: `
        <h1>Título do Artigo</h1>
        <p><em>Por: Autor • Data: ${new Date().toLocaleDateString()}</em></p>
        
        <h2>Introdução</h2>
        <p>Escreva uma introdução cativante para seu artigo...</p>
        
        <h2>Desenvolvimento</h2>
        <p>Desenvolva suas ideias principais aqui...</p>
        
        <h2>Conclusão</h2>
        <p>Finalize com uma conclusão impactante...</p>
      `,
      preview: '📰'
    },
    {
      id: 'report',
      title: 'Relatório',
      description: 'Template estruturado para relatórios',
      content: `
        <h1>Relatório: [Título]</h1>
        <p><strong>Data:</strong> ${new Date().toLocaleDateString()}</p>
        <p><strong>Responsável:</strong> [Nome]</p>
        
        <h2>Resumo Executivo</h2>
        <p>Resumo dos principais pontos...</p>
        
        <h2>Objetivos</h2>
        <ul>
          <li>Objetivo 1</li>
          <li>Objetivo 2</li>
          <li>Objetivo 3</li>
        </ul>
        
        <h2>Metodologia</h2>
        <p>Descreva a metodologia utilizada...</p>
        
        <h2>Resultados</h2>
        <p>Apresente os resultados obtidos...</p>
        
        <h2>Conclusões</h2>
        <p>Principais conclusões e recomendações...</p>
      `,
      preview: '📊'
    },
    {
      id: 'tutorial',
      title: 'Tutorial/Guia',
      description: 'Template para tutoriais passo a passo',
      content: `
        <h1>Como [Fazer Algo]: Guia Completo</h1>
        <p><em>Tempo estimado: X minutos • Nível: Iniciante/Intermediário/Avançado</em></p>
        
        <h2>O que você vai aprender</h2>
        <ul>
          <li>Tópico 1</li>
          <li>Tópico 2</li>
          <li>Tópico 3</li>
        </ul>
        
        <h2>Pré-requisitos</h2>
        <ul>
          <li>Requisito 1</li>
          <li>Requisito 2</li>
        </ul>
        
        <h2>Passo 1: [Título do Passo]</h2>
        <p>Explicação detalhada do primeiro passo...</p>
        
        <h2>Passo 2: [Título do Passo]</h2>
        <p>Explicação detalhada do segundo passo...</p>
        
        <h2>Passo 3: [Título do Passo]</h2>
        <p>Explicação detalhada do terceiro passo...</p>
        
        <h2>Conclusão</h2>
        <p>Parabéns! Você aprendeu como...</p>
      `,
      preview: '📚'
    },
    {
      id: 'proposal',
      title: 'Proposta',
      description: 'Template para propostas comerciais ou projetos',
      content: `
        <h1>Proposta: [Nome do Projeto]</h1>
        <p><strong>Para:</strong> [Cliente/Empresa]</p>
        <p><strong>De:</strong> [Seu Nome/Empresa]</p>
        <p><strong>Data:</strong> ${new Date().toLocaleDateString()}</p>
        
        <h2>Visão Geral</h2>
        <p>Breve descrição do projeto ou proposta...</p>
        
        <h2>Objetivos</h2>
        <ul>
          <li>Objetivo principal</li>
          <li>Objetivos secundários</li>
        </ul>
        
        <h2>Escopo do Trabalho</h2>
        <p>Detalhamento do que será entregue...</p>
        
        <h2>Cronograma</h2>
        <p>Timeline estimado para execução...</p>
        
        <h2>Investimento</h2>
        <p>Valores e condições de pagamento...</p>
        
        <h2>Próximos Passos</h2>
        <p>Como proceder após aprovação...</p>
      `,
      preview: '💼'
    },
    {
      id: 'meeting',
      title: 'Ata de Reunião',
      description: 'Template para registrar reuniões',
      content: `
        <h1>Ata de Reunião</h1>
        <p><strong>Data:</strong> ${new Date().toLocaleDateString()}</p>
        <p><strong>Horário:</strong> [Início] - [Fim]</p>
        <p><strong>Local/Plataforma:</strong> [Local ou ferramenta online]</p>
        
        <h2>Participantes</h2>
        <ul>
          <li>[Nome 1] - [Função]</li>
          <li>[Nome 2] - [Função]</li>
          <li>[Nome 3] - [Função]</li>
        </ul>
        
        <h2>Pauta</h2>
        <ol>
          <li>Item da pauta 1</li>
          <li>Item da pauta 2</li>
          <li>Item da pauta 3</li>
        </ol>
        
        <h2>Discussões e Decisões</h2>
        <p>Resumo das principais discussões...</p>
        
        <h2>Ações Definidas</h2>
        <ul>
          <li><strong>[Responsável]:</strong> Ação a ser executada - <em>Prazo: [data]</em></li>
          <li><strong>[Responsável]:</strong> Ação a ser executada - <em>Prazo: [data]</em></li>
        </ul>
        
        <h2>Próxima Reunião</h2>
        <p><strong>Data:</strong> [Data da próxima reunião]</p>
        <p><strong>Pauta prévia:</strong> [Tópicos a discutir]</p>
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
      template_id: 'blank'
    };
    
    setCurrentDocument(newDoc);
    setTitle(newDoc.title);
    
    // Atualizar conteúdo do editor Tiptap
    if (editor) {
      editor.commands.setContent(newDoc.content);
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
      editor.commands.setContent(newDoc.content);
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
        
        console.log('✅ Documento salvo com sucesso no banco');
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
          console.log('📤 Documento publicado:', result.document.title);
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

      // Usar o nodeId do documento atual ou gerar um único
      const documentId = currentDocument?.id || `doc-${Date.now()}`;
      const result = await ImageOperations.uploadImage(file, documentId);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.imageUrl) {
        // Inserir imagem no editor com URL permanente do Supabase
        editor.chain().focus().setImage({ src: result.imageUrl }).run();
        console.log('✅ Upload de imagem concluído:', result.imageUrl);
        
        // Limpar progresso após um breve delay
        setTimeout(() => {
          setIsUploadingImage(false);
          setUploadProgress(0);
        }, 1000);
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

      // Usar o nodeId do documento atual ou gerar um único
      const documentId = currentDocument?.id || `doc-${Date.now()}`;
      const result = await VideoOperations.uploadVideo(file, documentId);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.videoUrl) {
        // Inserir vídeo usando a extensão customizada
        editor.chain().focus().setVideo({
          src: result.videoUrl,
          type: file.type
        }).run();
        console.log('✅ Upload de vídeo concluído:', result.videoUrl);
        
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
      console.log(`🤖 Processando texto com IA (${type}):`, contentToProcess.substring(0, 100) + '...');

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
          // Substituir texto selecionado
          editor.chain().focus().deleteSelection().insertContent(result.content).run();
        } else {
          // Substituir todo o conteúdo
          editor.chain().focus().setContent(result.content).run();
        }
        
        console.log('✅ IA processou texto com sucesso');
        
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
              ) : documents.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-gray-400 mb-4">
                    <FileText size={64} className="mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">Nenhum documento ainda</h3>
                  <p className="text-gray-500">Comece criando seu primeiro documento HTML interativo usando os botões acima</p>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Seus Documentos ({documents.length})
                    </h3>
                    <button
                      onClick={loadUserDocuments}
                      className="text-sm text-blue-600 hover:text-blue-500"
                    >
                      🔄 Atualizar
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => {
                          setCurrentDocument(doc);
                          setTitle(doc.title);
                          if (editor) {
                            editor.commands.setContent(doc.content);
                          }
                          setIsEditing(true);
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 truncate flex-1">{doc.title}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            doc.publication_status === 'published' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {doc.publication_status === 'published' ? '🌐 Público' : '🔒 Privado'}
                          </span>
                        </div>
                        
                        {doc.description && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{doc.description}</p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center gap-3">
                            <span>📊 {doc.word_count || 0} palavras</span>
                            <span>⏱️ {doc.reading_time_minutes || 1} min</span>
                          </div>
                          <span>{new Date(doc.updated_at || '').toLocaleDateString()}</span>
                        </div>
                        
                        {doc.tags && doc.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {doc.tags.slice(0, 3).map((tag, index) => (
                              <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                {tag}
                              </span>
                            ))}
                            {doc.tags.length > 3 && (
                              <span className="text-xs text-gray-500">+{doc.tags.length - 3}</span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal de Templates */}
        {showTemplates && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Escolha um Template</h2>
                    <p className="text-gray-600 mt-1">Comece com um modelo pré-formatado para agilizar sua escrita</p>
                  </div>
                  <button
                    onClick={() => setShowTemplates(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                  >
                    ✕
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {documentTemplates.map((template) => (
                    <div
                      key={template.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
                      onClick={() => handleApplyTemplate(template)}
                    >
                      <div className="text-center mb-3">
                        <span className="text-3xl">{template.preview}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2 text-center">{template.title}</h3>
                      <p className="text-sm text-gray-600 text-center leading-relaxed">{template.description}</p>
                      
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <button className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors">
                          Usar Template
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Render do editor
  return (
    <>
      <div className="flex-1 bg-white flex flex-col">
        {/* Toolbar superior */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xl font-semibold text-gray-900 bg-transparent border-none outline-none focus:bg-gray-50 rounded px-2 py-1"
              />
              
              <div className="flex items-center gap-2 text-sm text-gray-500">
                {isSaving ? (
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 animate-spin border border-gray-400 border-t-transparent rounded-full"></div>
                    Salvando...
                  </span>
                ) : (
                  <span>Salvo automaticamente</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  showPreview 
                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Eye size={16} />
                {showPreview ? 'Editor' : 'Preview'}
              </button>
              
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                <Save size={16} />
                Salvar
              </button>
              
              <button
                onClick={handlePublish}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Share2 size={16} />
                Publicar
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Sidebar de ferramentas */}
          <div className="w-80 bg-gray-50 border-r border-gray-200 p-4">
            <div className="space-y-4">
              {/* Abas de ferramentas */}
              <div className="flex space-x-1 bg-white rounded-lg p-1">
                {[
                  { id: 'content', label: 'Conteúdo', icon: FileText },
                  { id: 'media', label: 'Mídia', icon: ImageIcon },
                  { id: 'ai', label: 'IA', icon: Wand2 },
                  { id: 'settings', label: 'Config', icon: Settings }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActivePanel(tab.id as any)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activePanel === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Conteúdo das abas */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                {activePanel === 'content' && editor && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Formatação</h3>
                    
                    {/* Toolbar de formatação */}
                    <div className="space-y-3">
                      {/* Botões de texto */}
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => editor.chain().focus().toggleBold().run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive('bold') ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Negrito"
                        >
                          <Bold size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().toggleItalic().run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive('italic') ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Itálico"
                        >
                          <Italic size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().toggleUnderline().run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive('underline') ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Sublinhado"
                        >
                          <UnderlineIcon size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().toggleStrike().run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive('strike') ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Riscado"
                        >
                          <Strikethrough size={16} />
                        </button>
                      </div>
                      
                      {/* Botões de alinhamento */}
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => editor.chain().focus().setTextAlign('left').run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive({ textAlign: 'left' }) ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Alinhar à esquerda"
                        >
                          <AlignLeft size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().setTextAlign('center').run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive({ textAlign: 'center' }) ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Centralizar"
                        >
                          <AlignCenter size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().setTextAlign('right').run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive({ textAlign: 'right' }) ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Alinhar à direita"
                        >
                          <AlignRight size={16} />
                        </button>
                        
                        <button
                          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                          className={`p-2 rounded hover:bg-gray-100 ${
                            editor.isActive({ textAlign: 'justify' }) ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                          }`}
                          title="Justificar"
                        >
                          <AlignJustify size={16} />
                        </button>
                      </div>
                      
                      {/* Botões de cabeçalho */}
                      <div className="space-y-1">
                        <button
                          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                          className={`w-full p-2 text-left hover:bg-gray-50 rounded ${
                            editor.isActive('heading', { level: 1 }) ? 'bg-blue-50 text-blue-700' : 'text-gray-600'
                          }`}
                        >
                          H1 - Título Principal
                        </button>
                        <button
                          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                          className={`w-full p-2 text-left hover:bg-gray-50 rounded ${
                            editor.isActive('heading', { level: 2 }) ? 'bg-blue-50 text-blue-700' : 'text-gray-600'
                          }`}
                        >
                          H2 - Subtítulo
                        </button>
                        <button
                          onClick={() => editor.chain().focus().setParagraph().run()}
                          className={`w-full p-2 text-left hover:bg-gray-50 rounded ${
                            editor.isActive('paragraph') ? 'bg-blue-50 text-blue-700' : 'text-gray-600'
                          }`}
                        >
                          P - Parágrafo
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activePanel === 'media' && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Mídia</h3>
                    <div className="space-y-3">
                      <button 
                        onClick={handleImageUpload}
                        disabled={isUploadingImage || isUploadingVideo}
                        className="w-full flex items-center gap-3 p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ImageIcon size={20} className="text-gray-400" />
                        <span className="text-gray-600">
                          {isUploadingImage ? 'Enviando Imagem...' : 'Adicionar Imagem'}
                        </span>
                      </button>
                      
                      <button 
                        onClick={handleVideoUpload}
                        disabled={isUploadingImage || isUploadingVideo}
                        className="w-full flex items-center gap-3 p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Video size={20} className="text-gray-400" />
                        <span className="text-gray-600">
                          {isUploadingVideo ? 'Enviando Vídeo...' : 'Adicionar Vídeo'}
                        </span>
                      </button>
                      
                      {/* Barra de progresso de upload */}
                      {(isUploadingImage || isUploadingVideo) && (
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>{isUploadingImage ? 'Upload de Imagem' : 'Upload de Vídeo'}</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                      
                      <div className="text-xs text-gray-500 mt-2">
                        <p>• Imagens: JPG, PNG, GIF, WebP, SVG</p>
                        <p>• Vídeos: MP4, WebM, MOV, OGG</p>
                        <p>• Imagens: até 10MB | Vídeos: até 100MB</p>
                        <p>• ✅ Armazenamento permanente no Supabase</p>
                      </div>
                    </div>
                  </div>
                )}

                {activePanel === 'ai' && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Assistente IA</h3>
                    <div className="space-y-3">
                      <button 
                        onClick={() => handleAIAssistance('improve')}
                        disabled={isProcessingAI}
                        className="w-full p-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50"
                      >
                        {isProcessingAI ? '⏳ Processando...' : '✨ Melhorar Texto'}
                      </button>
                      <button 
                        onClick={() => handleAIAssistance('continue')}
                        disabled={isProcessingAI}
                        className="w-full p-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all disabled:opacity-50"
                      >
                        {isProcessingAI ? '⏳ Processando...' : '📝 Continuar Escrevendo'}
                      </button>
                      <button 
                        onClick={() => handleAIAssistance('grammar')}
                        disabled={isProcessingAI}
                        className="w-full p-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50"
                      >
                        {isProcessingAI ? '⏳ Processando...' : '🔍 Corrigir Gramática'}
                      </button>
                      
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Prompt Personalizado</h4>
                        <textarea
                          placeholder="Digite uma instrução personalizada para a IA..."
                          className="w-full p-2 text-sm border border-gray-300 rounded-md resize-none"
                          rows={3}
                          value={customPrompt}
                          onChange={(e) => setCustomPrompt(e.target.value)}
                        />
                        <button
                          onClick={() => handleAIAssistance('custom')}
                          disabled={isProcessingAI}
                          className="mt-2 w-full p-2 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded-md transition-colors disabled:opacity-50"
                        >
                          {isProcessingAI ? '⏳ Processando...' : 'Aplicar Prompt'}
                        </button>
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <p>💡 Selecione texto no editor antes de usar a IA para edições específicas</p>
                        <div className="flex items-center gap-2 mt-2 p-2 bg-gray-100 rounded">
                          <div className={`w-2 h-2 rounded-full ${DeepseekTextService.isConfigured() ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className="text-xs">
                            {DeepseekTextService.isConfigured() 
                              ? `🤖 Deepseek conectado (${DeepseekTextService.getConfigInfo().keyPreview})`
                              : '⚠️ Deepseek não configurado'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activePanel === 'settings' && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Configurações</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                        <textarea 
                          placeholder="Breve descrição do documento..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                          rows={3}
                          value={currentDocument?.description || ''}
                          onChange={(e) => {
                            if (currentDocument) {
                              setCurrentDocument({
                                ...currentDocument,
                                description: e.target.value
                              });
                            }
                          }}
                        />
                      </div>
                      
                      <div>
                        <label className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            className="rounded"
                            checked={currentDocument?.is_public || false}
                            onChange={(e) => {
                              if (currentDocument) {
                                setCurrentDocument({
                                  ...currentDocument,
                                  is_public: e.target.checked
                                });
                              }
                            }}
                          />
                          <span className="text-sm text-gray-700">Documento público</span>
                        </label>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                        <input
                          type="text"
                          placeholder="Digite tags separadas por vírgula..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          value={currentDocument?.tags?.join(', ') || ''}
                          onChange={(e) => {
                            if (currentDocument) {
                              const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
                              setCurrentDocument({
                                ...currentDocument,
                                tags
                              });
                            }
                          }}
                        />
                      </div>
                      
                      <div className="pt-3 border-t border-gray-200">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Ações de Publicação</h4>
                        <div className="space-y-2">
                          <button
                            onClick={handlePublish}
                            className="w-full p-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors"
                          >
                            📤 Publicar Documento
                          </button>
                          
                          <button
                            onClick={() => {
                              if (currentDocument && navigator.share) {
                                navigator.share({
                                  title: currentDocument.title,
                                  text: currentDocument.description,
                                  url: window.location.href
                                });
                              } else {
                                // Fallback para copiar URL
                                navigator.clipboard.writeText(window.location.href);
                                alert('Link copiado para a área de transferência!');
                              }
                            }}
                            className="w-full p-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-md transition-colors"
                          >
                            🔗 Compartilhar Link
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Área principal do editor/preview */}
          <div className="flex-1 flex flex-col">
            {showPreview ? (
              // Modo Preview
              <div className="flex-1 p-8 bg-white overflow-auto">
                <div 
                  className="max-w-4xl mx-auto prose prose-lg"
                  dangerouslySetInnerHTML={{ __html: editor ? editor.getHTML() : '' }}
                />
              </div>
            ) : (
              // Modo Editor com Tiptap
              <div className="flex-1 bg-white">
                <div className="max-w-4xl mx-auto h-full">
                  {editor && (
                    <EditorContent 
                      editor={editor} 
                      className="h-full border border-gray-300 rounded-lg overflow-auto"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Inputs de arquivo ocultos */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          multiple
        />
        
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageFileChange}
          className="hidden"
        />
        
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={handleVideoFileChange}
          className="hidden"
        />
      </div>

      {/* Modal de Templates - SEMPRE disponível */}
      {showTemplates && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Escolha um Template</h2>
                  <p className="text-gray-600 mt-1">Comece com um modelo pré-formatado para agilizar sua escrita</p>
                </div>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documentTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => handleApplyTemplate(template)}
                  >
                    <div className="text-center mb-3">
                      <span className="text-3xl">{template.preview}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 text-center">{template.title}</h3>
                    <p className="text-sm text-gray-600 text-center leading-relaxed">{template.description}</p>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <button className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors">
                        Usar Template
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HtmlDocument;