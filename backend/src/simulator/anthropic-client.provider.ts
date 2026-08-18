import Anthropic from '@anthropic-ai/sdk';
import { ConfigService } from '@nestjs/config';
import { Provider } from '@nestjs/common';

/**
 * Token de injeção para o client da Anthropic — permite mockar o client
 * inteiro em testes unitários do SimulatorService (`new SimulatorService(
 * mockAnthropicClient, ...)`), sem bater na API de verdade. Ver
 * simulator.service.spec.ts.
 */
export const ANTHROPIC_CLIENT = Symbol('ANTHROPIC_CLIENT');

export const anthropicClientProvider: Provider = {
  provide: ANTHROPIC_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService) =>
    new Anthropic({
      // Só lido no backend — nunca prefixado com VITE_, nunca exposto ao
      // front (ver backend/.env.example).
      apiKey: config.getOrThrow<string>('ANTHROPIC_API_KEY'),
    }),
};
