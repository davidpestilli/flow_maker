// deepseekTextService.ts - Serviço para processamento de texto com Deepseek
export interface DeepseekTextResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface TextProcessingResult {
  success: boolean;
  content?: string;
  error?: string;
}

export class DeepseekTextService {
  private static API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
  private static BASE_URL = 'https://api.deepseek.com/chat/completions';

  /**
   * Melhora um texto tornando-o mais claro e profissional
   */
  static async improveText(text: string): Promise<TextProcessingResult> {
    const systemPrompt = `Você é um especialista em escrita e comunicação. Sua tarefa é melhorar textos tornando-os mais claros, envolventes e profissionais.

INSTRUÇÕES:
- Mantenha o significado original
- Melhore a clareza e fluidez
- Use linguagem mais profissional e envolvente
- Corrija erros gramaticais e ortográficos
- Mantenha o mesmo tom e estilo quando possível
- Responda APENAS com o texto melhorado, sem comentários adicionais`;

    const userPrompt = `Melhore o seguinte texto:\n\n${text}`;

    return this.processText(systemPrompt, userPrompt);
  }

  /**
   * Continua um texto de forma natural e coerente
   */
  static async continueText(text: string): Promise<TextProcessingResult> {
    const systemPrompt = `Você é um escritor especialista em dar continuidade a textos. Sua tarefa é continuar textos de forma natural, coerente e envolvente.

INSTRUÇÕES:
- Continue o texto de forma natural e fluida
- Mantenha o mesmo tom e estilo
- Seja coerente com o contexto estabelecido
- Adicione conteúdo relevante e interessante
- Evite repetições desnecessárias
- Responda APENAS com a continuação do texto, sem comentários adicionais`;

    const userPrompt = `Continue este texto de forma natural:\n\n${text}`;

    return this.processText(systemPrompt, userPrompt);
  }

  /**
   * Corrige erros gramaticais, ortográficos e de pontuação
   */
  static async correctGrammar(text: string): Promise<TextProcessingResult> {
    const systemPrompt = `Você é um especialista em gramática, ortografia e pontuação da língua portuguesa. Sua tarefa é corrigir apenas os erros sem alterar o conteúdo ou estilo do texto.

INSTRUÇÕES:
- Corrija apenas erros gramaticais, ortográficos e de pontuação
- NÃO altere o conteúdo, estilo ou significado
- NÃO reescreva frases que estejam corretas
- Mantenha a formatação original
- Respeite o registro linguístico (formal/informal)
- Responda APENAS com o texto corrigido, sem comentários adicionais`;

    const userPrompt = `Corrija apenas os erros gramaticais, ortográficos e de pontuação neste texto:\n\n${text}`;

    return this.processText(systemPrompt, userPrompt);
  }

  /**
   * Processa texto com prompt personalizado
   */
  static async customProcessing(text: string, customPrompt: string): Promise<TextProcessingResult> {
    const systemPrompt = `Você é um assistente de escrita especializado. Execute a tarefa solicitada pelo usuário de forma precisa e profissional.

INSTRUÇÕES:
- Execute exatamente o que foi solicitado
- Seja preciso e direto
- Mantenha a qualidade profissional
- Responda de forma clara e útil`;

    const userPrompt = `${customPrompt}\n\nTexto para processar:\n\n${text}`;

    return this.processText(systemPrompt, userPrompt);
  }

  /**
   * Método base para processar texto com Deepseek
   */
  private static async processText(systemPrompt: string, userPrompt: string): Promise<TextProcessingResult> {
    try {
      console.log('🤖 Processando texto com Deepseek...');

      if (!this.API_KEY) {
        throw new Error('VITE_DEEPSEEK_API_KEY não configurada no arquivo .env');
      }

      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7, // Criatividade moderada para texto
          max_tokens: 4000, // Limite generoso para textos longos
          stream: false
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API Deepseek: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data: DeepseekTextResponse = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Resposta vazia da API Deepseek');
      }

      console.log('✅ Texto processado com sucesso');
      
      return {
        success: true,
        content: content.trim()
      };

    } catch (error) {
      console.error('❌ Erro ao processar texto:', error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      };
    }
  }

  /**
   * Verifica se a API está configurada corretamente
   */
  static isConfigured(): boolean {
    return !!this.API_KEY && this.API_KEY.startsWith('sk-');
  }

  /**
   * Obtém informações sobre a configuração da API
   */
  static getConfigInfo(): { configured: boolean; keyPreview?: string } {
    const configured = this.isConfigured();
    
    return {
      configured,
      keyPreview: configured ? `${this.API_KEY!.substring(0, 8)}...` : undefined
    };
  }

  /**
   * Testa a conectividade com a API
   */
  static async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const result = await this.improveText('Teste de conexão.');
      
      return {
        success: result.success,
        error: result.error
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      };
    }
  }
}