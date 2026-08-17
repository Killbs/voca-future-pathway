import { LoggerService, LogLevel } from '@nestjs/common';

/**
 * Logger em JSON estruturado (uma linha por evento), conforme a convenção
 * do projeto (ver CLAUDE.md: "logs devem seguir boas práticas de
 * arquitetura, em formato JSON").
 */
export class JsonLoggerService implements LoggerService {
  private write(level: LogLevel, message: unknown, context?: string, extra?: Record<string, unknown>) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      context,
      message: message instanceof Error ? message.message : message,
      stack: message instanceof Error ? message.stack : undefined,
      ...extra,
    };
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  }

  log(message: unknown, context?: string) {
    this.write('log', message, context);
  }

  error(message: unknown, trace?: string, context?: string) {
    this.write('error', message, context, trace ? { trace } : undefined);
  }

  warn(message: unknown, context?: string) {
    this.write('warn', message, context);
  }

  debug(message: unknown, context?: string) {
    this.write('debug', message, context);
  }

  verbose(message: unknown, context?: string) {
    this.write('verbose', message, context);
  }
}
