import { ConsoleLogger } from '@nestjs/common';
import api from '@opentelemetry/api';

export class LoggerService extends ConsoleLogger {
  Log(message: string, trace?: any) {
    const activeSpan = api.trace.getSpan(api.context.active());
    activeSpan?.addEvent('log', { message });
    this.log(message, trace);
  }

  Error(message: string, trace?: string) {
    const activeSpan = api.trace.getSpan(api.context.active());
    activeSpan?.addEvent('error', { message, trace });
    this.error(message, trace);
  }

  Warn(message: string) {
    const activeSpan = api.trace.getSpan(api.context.active());
    activeSpan?.addEvent('warn', { message });
    this.warn(message);
  }

  Debug(message: string) {
    const activeSpan = api.trace.getSpan(api.context.active());
    activeSpan?.addEvent('debug', { message });
    this.debug(message);
  }
}
