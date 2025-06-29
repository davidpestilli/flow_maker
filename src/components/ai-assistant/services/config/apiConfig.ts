export class ApiConfig {
  private static API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
  private static BASE_URL = 'https://api.openai.com/v1/chat/completions';

  static getApiKey(): string {
    return this.API_KEY;
  }

  static getBaseUrl(): string {
    return this.BASE_URL;
  }

  static getDefaultHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.API_KEY}`,
    };
  }
}