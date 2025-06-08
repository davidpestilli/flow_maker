// services/ai/templateGenerator.ts - Gerador de templates fallback

import type { AIFlowchartResponse, GenerationOptions, AINode, AIEdge } from './types';
import { COLOR_SCHEMES } from './types';

/**
 * Gerador de templates fallback para quando a API falha
 */
export class TemplateGenerator {
  
  /**
   * Gera template baseado no contexto do prompt
   */
  static generateTemplate(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    const promptLower = prompt.toLowerCase();
    
    // Detectar tipo de fluxo baseado no prompt
    if (promptLower.includes('login') || promptLower.includes('autenticação') || promptLower.includes('acesso')) {
      return this.createLoginTemplate(options);
    }
    
    if (promptLower.includes('pagamento') || promptLower.includes('compra') || promptLower.includes('checkout')) {
      return this.createPaymentTemplate(options);
    }
    
    if (promptLower.includes('aprovação') || promptLower.includes('análise') || promptLower.includes('validação')) {
      return this.createApprovalTemplate(options);
    }
    
    if (promptLower.includes('cadastro') || promptLower.includes('registro') || promptLower.includes('formulário')) {
      return this.createRegistrationTemplate(options);
    }
    
    if (promptLower.includes('pedido') || promptLower.includes('solicitação') || promptLower.includes('requisição')) {
      return this.createOrderTemplate(options);
    }
    
    // Template genérico adaptativo
    return this.createAdaptiveTemplate(prompt, options);
  }
  
  /**
   * Template de login/autenticação
   */
  private static createLoginTemplate(options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    
    const baseNodes: AINode[] = [
      {
        id: 'start',
        type: 'ellipse',
        label: 'Início do Login',
        position: { x: 400, y: 100 },
        style: {
          backgroundColor: colors.start,
          textColor: '#ffffff',
          icon: options.addIcons ? '🚀' : '',
          fontSize: 14
        },
        metadata: {
          category: 'start',
          isInteractive: false,
          order: 1
        }
      },
      {
        id: 'show_form',
        type: 'square',
        label: 'Exibir Formulário de Login',
        position: { x: 400, y: 300 },
        style: {
          backgroundColor: colors.process,
          textColor: '#ffffff',
          icon: options.addIcons ? '📝' : '',
          fontSize: 14
        },
        metadata: {
          category: 'process',
          isInteractive: false,
          order: 2
        }
      }
    ];
    
    const baseEdges: AIEdge[] = [
      {
        from: 'start',
        to: 'show_form',
        label: '',
        style: { animated: true, color: '#374151' }
      }
    ];
    
    // Adicionar complexidade baseada nas opções
    if (options.includeDecisions) {
      const validateCredentialsNode: AINode = {
        id: 'validate_credentials',
        type: 'triangle',
        label: 'Credenciais válidas?',
        position: { x: 400, y: 500 },
        style: {
          backgroundColor: colors.decision,
          textColor: '#ffffff',
          icon: options.addIcons ? '❓' : '',
          fontSize: 14
        },
        metadata: {
          category: 'decision',
          isInteractive: false,
          order: 3
        }
      };
      
      const successNode: AINode = {
        id: 'success',
        type: 'ellipse',
        label: 'Acesso Liberado',
        position: { x: 250, y: 700 },
        style: {
          backgroundColor: colors.end,
          textColor: '#ffffff',
          icon: options.addIcons ? '✅' : '',
          fontSize: 14
        },
        metadata: {
          category: 'end',
          isInteractive: false,
          order: 4
        }
      };
      
      const errorNode: AINode = {
        id: 'error',
        type: 'square',
        label: 'Mostrar Erro',
        position: { x: 550, y: 700 },
        style: {
          backgroundColor: '#ef4444',
          textColor: '#ffffff',
          icon: options.addIcons ? '❌' : '',
          fontSize: 14
        },
        metadata: {
          category: 'process',
          isInteractive: false,
          order: 4
        }
      };
      
      baseNodes.push(validateCredentialsNode, successNode, errorNode);
      
      // Adicionar edges para decisão
      baseEdges.push(
        { from: 'show_form', to: 'validate_credentials', label: '', style: { animated: true, color: '#374151' } },
        { from: 'validate_credentials', to: 'success', label: 'Sim', style: { animated: true, color: colors.end } },
        { from: 'validate_credentials', to: 'error', label: 'Não', style: { animated: true, color: '#ef4444' } }
      );
      
      if (options.detectLoops) {
        baseEdges.push({
          from: 'error',
          to: 'show_form',
          label: 'Tentar novamente',
          style: { animated: true, color: '#f59e0b' }
        });
      }
    } else {
      baseNodes.push({
        id: 'process_login',
        type: 'square' as const,
        label: 'Processar Login',
        position: { x: 400, y: 500 },
        style: {
          backgroundColor: colors.process,
          textColor: '#ffffff',
          icon: options.addIcons ? '⚙️' : '',
          fontSize: 14
        },
        metadata: {
          category: 'process' as const,
          isInteractive: false,
          order: 3
        }
      });
      
      baseNodes.push({
        id: 'end',
        type: 'ellipse' as const,
        label: 'Login Concluído',
        position: { x: 400, y: 700 },
        style: {
          backgroundColor: colors.end,
          textColor: '#ffffff',
          icon: options.addIcons ? '✅' : '',
          fontSize: 14
        },
        metadata: {
          category: 'end' as const,
          isInteractive: false,
          order: 4
        }
      });
      
      baseEdges.push(
        { from: 'show_form', to: 'process_login', label: '', style: { animated: true, color: '#374151' } },
        { from: 'process_login', to: 'end', label: '', style: { animated: true, color: '#374151' } }
      );
    }
    
    return {
      title: 'Sistema de Login',
      description: 'Fluxo de autenticação de usuário',
      nodes: baseNodes,
      edges: baseEdges
    };
  }
  
  /**
   * Template de pagamento
   */
  private static createPaymentTemplate(options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    
    return {
      title: 'Processo de Pagamento',
      description: 'Fluxo de processamento de pagamento',
      nodes: [
        {
          id: 'start',
          type: 'ellipse' as const,
          label: 'Iniciar Pagamento',
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: colors.start,
            textColor: '#ffffff',
            icon: options.addIcons ? '💳' : '',
            fontSize: 14
          },
          metadata: { category: 'start' as const, isInteractive: false, order: 1 }
        },
        {
          id: 'select_method',
          type: 'square' as const,
          label: 'Selecionar Método de Pagamento',
          position: { x: 400, y: 300 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '💰' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 2 }
        },
        {
          id: 'validate_data',
          type: 'square' as const,
          label: 'Validar Dados de Pagamento',
          position: { x: 400, y: 500 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '🔍' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 3 }
        },
        ...(options.includeDecisions ? [
          {
            id: 'payment_approved',
            type: 'triangle' as const,
            label: 'Pagamento aprovado?',
            position: { x: 400, y: 700 },
            style: {
              backgroundColor: colors.decision,
              textColor: '#ffffff',
              icon: options.addIcons ? '❓' : '',
              fontSize: 14
            },
            metadata: { category: 'decision' as const, isInteractive: false, order: 4 }
          },
          {
            id: 'success',
            type: 'ellipse' as const,
            label: 'Pagamento Confirmado',
            position: { x: 250, y: 900 },
            style: {
              backgroundColor: colors.end,
              textColor: '#ffffff',
              icon: options.addIcons ? '✅' : '',
              fontSize: 14
            },
            metadata: { category: 'end' as const, isInteractive: false, order: 5 }
          },
          {
            id: 'failed',
            type: 'ellipse' as const,
            label: 'Pagamento Rejeitado',
            position: { x: 550, y: 900 },
            style: {
              backgroundColor: '#ef4444',
              textColor: '#ffffff',
              icon: options.addIcons ? '❌' : '',
              fontSize: 14
            },
            metadata: { category: 'end' as const, isInteractive: false, order: 5 }
          }
        ] : [
          {
            id: 'process_payment',
            type: 'square' as const,
            label: 'Processar Pagamento',
            position: { x: 400, y: 700 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '⚙️' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          },
          {
            id: 'end',
            type: 'ellipse' as const,
            label: 'Pagamento Concluído',
            position: { x: 400, y: 900 },
            style: {
              backgroundColor: colors.end,
              textColor: '#ffffff',
              icon: options.addIcons ? '✅' : '',
              fontSize: 14
            },
            metadata: { category: 'end' as const, isInteractive: false, order: 5 }
          }
        ])
      ],
      edges: [
        { from: 'start', to: 'select_method', label: '', style: { animated: true, color: '#374151' } },
        { from: 'select_method', to: 'validate_data', label: '', style: { animated: true, color: '#374151' } },
        ...(options.includeDecisions ? [
          { from: 'validate_data', to: 'payment_approved', label: '', style: { animated: true, color: '#374151' } },
          { from: 'payment_approved', to: 'success', label: 'Aprovado', style: { animated: true, color: colors.end } },
          { from: 'payment_approved', to: 'failed', label: 'Rejeitado', style: { animated: true, color: '#ef4444' } }
        ] : [
          { from: 'validate_data', to: 'process_payment', label: '', style: { animated: true, color: '#374151' } },
          { from: 'process_payment', to: 'end', label: '', style: { animated: true, color: '#374151' } }
        ])
      ]
    };
  }
  
  /**
   * Template de aprovação
   */
  private static createApprovalTemplate(options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    
    return {
      title: 'Processo de Aprovação',
      description: 'Fluxo de análise e aprovação de solicitações',
      nodes: [
        {
          id: 'start',
          type: 'ellipse' as const,
          label: 'Nova Solicitação',
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: colors.start,
            textColor: '#ffffff',
            icon: options.addIcons ? '📋' : '',
            fontSize: 14
          },
          metadata: { category: 'start' as const, isInteractive: false, order: 1 }
        },
        {
          id: 'review',
          type: 'square' as const,
          label: 'Revisar Documentação',
          position: { x: 400, y: 300 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '📄' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 2 }
        },
        {
          id: 'validate',
          type: 'square' as const,
          label: 'Validar Informações',
          position: { x: 400, y: 500 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '🔍' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 3 }
        },
        {
          id: 'decision',
          type: 'triangle' as const,
          label: 'Aprovar solicitação?',
          position: { x: 400, y: 700 },
          style: {
            backgroundColor: colors.decision,
            textColor: '#ffffff',
            icon: options.addIcons ? '❓' : '',
            fontSize: 14
          },
          metadata: { category: 'decision' as const, isInteractive: false, order: 4 }
        },
        {
          id: 'approved',
          type: 'ellipse' as const,
          label: 'Solicitação Aprovada',
          position: { x: 250, y: 900 },
          style: {
            backgroundColor: colors.end,
            textColor: '#ffffff',
            icon: options.addIcons ? '✅' : '',
            fontSize: 14
          },
          metadata: { category: 'end' as const, isInteractive: false, order: 5 }
        },
        {
          id: 'rejected',
          type: 'ellipse' as const,
          label: 'Solicitação Rejeitada',
          position: { x: 550, y: 900 },
          style: {
            backgroundColor: '#ef4444',
            textColor: '#ffffff',
            icon: options.addIcons ? '❌' : '',
            fontSize: 14
          },
          metadata: { category: 'end' as const, isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: 'start', to: 'review', label: '', style: { animated: true, color: '#374151' } },
        { from: 'review', to: 'validate', label: '', style: { animated: true, color: '#374151' } },
        { from: 'validate', to: 'decision', label: '', style: { animated: true, color: '#374151' } },
        { from: 'decision', to: 'approved', label: 'Sim', style: { animated: true, color: colors.end } },
        { from: 'decision', to: 'rejected', label: 'Não', style: { animated: true, color: '#ef4444' } }
      ]
    };
  }
  
  /**
   * Template de registro/cadastro
   */
  private static createRegistrationTemplate(options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    
    return {
      title: 'Sistema de Cadastro',
      description: 'Fluxo de registro de novo usuário',
      nodes: [
        {
          id: 'start',
          type: 'ellipse' as const,
          label: 'Iniciar Cadastro',
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: colors.start,
            textColor: '#ffffff',
            icon: options.addIcons ? '📝' : '',
            fontSize: 14
          },
          metadata: { category: 'start' as const, isInteractive: false, order: 1 }
        },
        {
          id: 'collect_data',
          type: 'square' as const,
          label: 'Coletar Dados Pessoais',
          position: { x: 400, y: 300 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '👤' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 2 }
        },
        ...(options.includeDecisions ? [
          {
            id: 'validate_email',
            type: 'triangle' as const,
            label: 'Email válido?',
            position: { x: 400, y: 500 },
            style: {
              backgroundColor: colors.decision,
              textColor: '#ffffff',
              icon: options.addIcons ? '📧' : '',
              fontSize: 14
            },
            metadata: { category: 'decision' as const, isInteractive: false, order: 3 }
          },
          {
            id: 'send_confirmation',
            type: 'square' as const,
            label: 'Enviar Email de Confirmação',
            position: { x: 400, y: 700 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '📨' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          },
          {
            id: 'error_email',
            type: 'square' as const,
            label: 'Solicitar Email Válido',
            position: { x: 600, y: 500 },
            style: {
              backgroundColor: '#ef4444',
              textColor: '#ffffff',
              icon: options.addIcons ? '❌' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 3 }
          }
        ] : [
          {
            id: 'validate_data',
            type: 'square' as const,
            label: 'Validar Dados',
            position: { x: 400, y: 500 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '✅' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 3 }
          },
          {
            id: 'create_account',
            type: 'square' as const,
            label: 'Criar Conta',
            position: { x: 400, y: 700 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '🔐' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          }
        ]),
        {
          id: 'end',
          type: 'ellipse' as const,
          label: 'Cadastro Concluído',
          position: { x: 400, y: 900 },
          style: {
            backgroundColor: colors.end,
            textColor: '#ffffff',
            icon: options.addIcons ? '🎉' : '',
            fontSize: 14
          },
          metadata: { category: 'end' as const, isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: 'start', to: 'collect_data', label: '', style: { animated: true, color: '#374151' } },
        ...(options.includeDecisions ? [
          { from: 'collect_data', to: 'validate_email', label: '', style: { animated: true, color: '#374151' } },
          { from: 'validate_email', to: 'send_confirmation', label: 'Sim', style: { animated: true, color: colors.end } },
          { from: 'validate_email', to: 'error_email', label: 'Não', style: { animated: true, color: '#ef4444' } },
          { from: 'send_confirmation', to: 'end', label: '', style: { animated: true, color: '#374151' } },
          ...(options.detectLoops ? [
            { from: 'error_email', to: 'collect_data', label: 'Corrigir', style: { animated: true, color: '#f59e0b' } }
          ] : [])
        ] : [
          { from: 'collect_data', to: 'validate_data', label: '', style: { animated: true, color: '#374151' } },
          { from: 'validate_data', to: 'create_account', label: '', style: { animated: true, color: '#374151' } },
          { from: 'create_account', to: 'end', label: '', style: { animated: true, color: '#374151' } }
        ])
      ]
    };
  }
  
  /**
   * Template de pedido/ordem
   */
  private static createOrderTemplate(options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    
    return {
      title: 'Processamento de Pedido',
      description: 'Fluxo de criação e processamento de pedidos',
      nodes: [
        {
          id: 'start',
          type: 'ellipse' as const,
          label: 'Novo Pedido',
          position: { x: 400, y: 100 },
          style: {
            backgroundColor: colors.start,
            textColor: '#ffffff',
            icon: options.addIcons ? '🛒' : '',
            fontSize: 14
          },
          metadata: { category: 'start' as const, isInteractive: false, order: 1 }
        },
        {
          id: 'validate_stock',
          type: 'square' as const,
          label: 'Verificar Estoque',
          position: { x: 400, y: 300 },
          style: {
            backgroundColor: colors.process,
            textColor: '#ffffff',
            icon: options.addIcons ? '📦' : '',
            fontSize: 14
          },
          metadata: { category: 'process' as const, isInteractive: false, order: 2 }
        },
        ...(options.includeDecisions ? [
          {
            id: 'stock_available',
            type: 'triangle' as const,
            label: 'Estoque disponível?',
            position: { x: 400, y: 500 },
            style: {
              backgroundColor: colors.decision,
              textColor: '#ffffff',
              icon: options.addIcons ? '❓' : '',
              fontSize: 14
            },
            metadata: { category: 'decision' as const, isInteractive: false, order: 3 }
          },
          {
            id: 'process_order',
            type: 'square' as const,
            label: 'Processar Pedido',
            position: { x: 250, y: 700 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '⚙️' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          },
          {
            id: 'backorder',
            type: 'square' as const,
            label: 'Criar Backorder',
            position: { x: 550, y: 700 },
            style: {
              backgroundColor: '#f59e0b',
              textColor: '#ffffff',
              icon: options.addIcons ? '⏳' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          }
        ] : [
          {
            id: 'calculate_total',
            type: 'square' as const,
            label: 'Calcular Total',
            position: { x: 400, y: 500 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '💰' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 3 }
          },
          {
            id: 'generate_invoice',
            type: 'square' as const,
            label: 'Gerar Fatura',
            position: { x: 400, y: 700 },
            style: {
              backgroundColor: colors.process,
              textColor: '#ffffff',
              icon: options.addIcons ? '🧾' : '',
              fontSize: 14
            },
            metadata: { category: 'process' as const, isInteractive: false, order: 4 }
          }
        ]),
        {
          id: 'end',
          type: 'ellipse' as const,
          label: 'Pedido Finalizado',
          position: { x: 400, y: 900 },
          style: {
            backgroundColor: colors.end,
            textColor: '#ffffff',
            icon: options.addIcons ? '✅' : '',
            fontSize: 14
          },
          metadata: { category: 'end' as const, isInteractive: false, order: 5 }
        }
      ],
      edges: [
        { from: 'start', to: 'validate_stock', label: '', style: { animated: true, color: '#374151' } },
        ...(options.includeDecisions ? [
          { from: 'validate_stock', to: 'stock_available', label: '', style: { animated: true, color: '#374151' } },
          { from: 'stock_available', to: 'process_order', label: 'Sim', style: { animated: true, color: colors.end } },
          { from: 'stock_available', to: 'backorder', label: 'Não', style: { animated: true, color: '#f59e0b' } },
          { from: 'process_order', to: 'end', label: '', style: { animated: true, color: '#374151' } },
          { from: 'backorder', to: 'end', label: '', style: { animated: true, color: '#374151' } }
        ] : [
          { from: 'validate_stock', to: 'calculate_total', label: '', style: { animated: true, color: '#374151' } },
          { from: 'calculate_total', to: 'generate_invoice', label: '', style: { animated: true, color: '#374151' } },
          { from: 'generate_invoice', to: 'end', label: '', style: { animated: true, color: '#374151' } }
        ])
      ]
    };
  }
  
  /**
   * Template genérico adaptativo
   */
  private static createAdaptiveTemplate(prompt: string, options: GenerationOptions): AIFlowchartResponse {
    const colors = COLOR_SCHEMES[options.style];
    const promptWords = prompt.toLowerCase().split(' ');
    
    // Tentar extrair verbos de ação do prompt
    const actionVerbs = ['processar', 'validar', 'verificar', 'analisar', 'gerar', 'criar', 'enviar', 'calcular'];
    const foundActions = actionVerbs.filter(verb => 
      promptWords.some(word => word.includes(verb.substring(0, 4)))
    );
    
    // Gerar título baseado no prompt
    const title = this.generateTitleFromPrompt(prompt);
    
    const baseNodes: AINode[] = [
      {
        id: 'start',
        type: 'ellipse',
        label: 'Início do Processo',
        position: { x: 400, y: 100 },
        style: {
          backgroundColor: colors.start,
          textColor: '#ffffff',
          icon: options.addIcons ? '🚀' : '',
          fontSize: 14
        },
        metadata: { category: 'start', isInteractive: false, order: 1 }
      }
    ];
    
    const baseEdges: AIEdge[] = [];
    let currentY = 300;
    let nodeCounter = 2;
    
    // Adicionar nós baseados nas ações encontradas ou usar padrão
    const actionsToUse = foundActions.length > 0 ? foundActions.slice(0, 3) : ['coletar', 'processar', 'finalizar'];
    
    actionsToUse.forEach((action, index) => {
      const nodeId = `action_${index + 1}`;
      const isLastAction = index === actionsToUse.length - 1;
      
      const actionNode: AINode = {
        id: nodeId,
        type: 'square',
        label: this.capitalizeFirst(action) + ' Dados',
        position: { x: 400, y: currentY },
        style: {
          backgroundColor: colors.process,
          textColor: '#ffffff',
          icon: options.addIcons ? this.getIconForAction(action) : '',
          fontSize: 14
        },
        metadata: { category: 'process', isInteractive: false, order: nodeCounter }
      };
      
      baseNodes.push(actionNode);
      
      // Conectar com o nó anterior
      const previousNodeId = index === 0 ? 'start' : `action_${index}`;
      baseEdges.push({
        from: previousNodeId,
        to: nodeId,
        label: '',
        style: { animated: true, color: '#374151' }
      });
      
      currentY += 200;
      nodeCounter++;
      
      // Adicionar decisão se for o penúltimo nó e includeDecisions estiver ativo
      if (options.includeDecisions && isLastAction && actionsToUse.length > 1) {
        const decisionId = 'decision_point';
        const decisionNode: AINode = {
          id: decisionId,
          type: 'triangle',
          label: 'Processo bem-sucedido?',
          position: { x: 400, y: currentY },
          style: {
            backgroundColor: colors.decision,
            textColor: '#ffffff',
            icon: options.addIcons ? '❓' : '',
            fontSize: 14
          },
          metadata: { category: 'decision', isInteractive: false, order: nodeCounter }
        };
        
        baseNodes.push(decisionNode);
        
        baseEdges.push({
          from: nodeId,
          to: decisionId,
          label: '',
          style: { animated: true, color: '#374151' }
        });
        
        currentY += 200;
        nodeCounter++;
        
        // Adicionar nós de sucesso e erro
        const successNode: AINode = {
          id: 'success',
          type: 'ellipse',
          label: 'Processo Concluído',
          position: { x: 250, y: currentY },
          style: {
            backgroundColor: colors.end,
            textColor: '#ffffff',
            icon: options.addIcons ? '✅' : '',
            fontSize: 14
          },
          metadata: { category: 'end', isInteractive: false, order: nodeCounter }
        };
        
        const retryNode: AINode = {
          id: 'retry',
          type: 'square',
          label: 'Corrigir e Repetir',
          position: { x: 550, y: currentY },
          style: {
            backgroundColor: '#f59e0b',
            textColor: '#ffffff',
            icon: options.addIcons ? '🔄' : '',
            fontSize: 14
          },
          metadata: { category: 'process', isInteractive: false, order: nodeCounter }
        };
        
        baseNodes.push(successNode, retryNode);
        
        baseEdges.push(
          {
            from: decisionId,
            to: 'success',
            label: 'Sim',
            style: { animated: true, color: colors.end }
          },
          {
            from: decisionId,
            to: 'retry',
            label: 'Não',
            style: { animated: true, color: '#f59e0b' }
          }
        );
        
        if (options.detectLoops) {
          baseEdges.push({
            from: 'retry',
            to: 'action_1',
            label: 'Reiniciar',
            style: { animated: true, color: '#374151' }
          });
        }
        
        return; // Sair do loop
      }
    });
    
    // Se não adicionamos decisão, adicionar nó final simples
    if (!options.includeDecisions || actionsToUse.length <= 1) {
      const lastActionId = actionsToUse.length > 0 ? `action_${actionsToUse.length}` : 'start';
      
      const endNode: AINode = {
        id: 'end',
        type: 'ellipse',
        label: 'Processo Finalizado',
        position: { x: 400, y: currentY },
        style: {
          backgroundColor: colors.end,
          textColor: '#ffffff',
          icon: options.addIcons ? '🏁' : '',
          fontSize: 14
        },
        metadata: { category: 'end', isInteractive: false, order: nodeCounter }
      };
      
      baseNodes.push(endNode);
      
      baseEdges.push({
        from: lastActionId,
        to: 'end',
        label: '',
        style: { animated: true, color: '#374151' }
      });
    }
    
    return {
      title,
      description: `Processo personalizado baseado em: ${prompt}`,
      nodes: baseNodes,
      edges: baseEdges
    };
  }
  
  /**
   * Gera título baseado no prompt
   */
  private static generateTitleFromPrompt(prompt: string): string {
    const words = prompt.toLowerCase().split(' ');
    
    // Palavras-chave para diferentes tipos de processo
    const keywords = {
      'sistema': 'Sistema',
      'processo': 'Processo',
      'fluxo': 'Fluxo',
      'análise': 'Análise',
      'gestão': 'Gestão',
      'controle': 'Controle'
    };
    
    for (const [keyword, title] of Object.entries(keywords)) {
      if (words.includes(keyword)) {
        const remainingWords = words.filter(w => w !== keyword).slice(0, 2);
        return `${title} ${remainingWords.map(w => this.capitalizeFirst(w)).join(' ')}`.trim();
      }
    }
    
    // Fallback: usar as primeiras palavras significativas
    const significantWords = words.filter(w => w.length > 3).slice(0, 3);
    if (significantWords.length > 0) {
      return `Processo ${significantWords.map(w => this.capitalizeFirst(w)).join(' ')}`;
    }
    
    return 'Processo Personalizado';
  }
  
  /**
   * Capitaliza primeira letra
   */
  private static capitalizeFirst(word: string): string {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
  
  /**
   * Retorna ícone baseado na ação
   */
  private static getIconForAction(action: string): string {
    const iconMap: { [key: string]: string } = {
      'processar': '⚙️',
      'validar': '✅',
      'verificar': '🔍',
      'analisar': '📊',
      'gerar': '📋',
      'criar': '✨',
      'enviar': '📤',
      'calcular': '🔢',
      'coletar': '📥',
      'finalizar': '🏁'
    };
    
    return iconMap[action] || '📋';
  }
}