/**
 * Logger utility for artwork import script
 * Provides structured logging with timestamps and color coding
 */

export enum LogLevel {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
}

class Logger {
  private logs: LogEntry[] = [];
  private enableDebug: boolean;

  constructor(enableDebug: boolean = false) {
    this.enableDebug = enableDebug;
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private colorize(level: LogLevel, message: string): string {
    const colors: Record<LogLevel, string> = {
      [LogLevel.INFO]: '\x1b[36m',      // Cyan
      [LogLevel.SUCCESS]: '\x1b[32m',   // Green
      [LogLevel.WARNING]: '\x1b[33m',   // Yellow
      [LogLevel.ERROR]: '\x1b[31m',     // Red
      [LogLevel.DEBUG]: '\x1b[35m',     // Magenta
    };
    const reset = '\x1b[0m';
    return `${colors[level]}[${level}]${reset} ${message}`;
  }

  private log(level: LogLevel, message: string, data?: any) {
    const timestamp = this.formatTimestamp();
    const entry: LogEntry = { timestamp, level, message, data };
    this.logs.push(entry);

    if (level === LogLevel.DEBUG && !this.enableDebug) {
      return; // Skip debug logs if not enabled
    }

    const formattedMessage = this.colorize(level, message);
    console.log(`${timestamp} ${formattedMessage}`);

    if (data) {
      console.log(JSON.stringify(data, null, 2));
    }
  }

  info(message: string, data?: any) {
    this.log(LogLevel.INFO, message, data);
  }

  success(message: string, data?: any) {
    this.log(LogLevel.SUCCESS, message, data);
  }

  warning(message: string, data?: any) {
    this.log(LogLevel.WARNING, message, data);
  }

  error(message: string, data?: any) {
    this.log(LogLevel.ERROR, message, data);
  }

  debug(message: string, data?: any) {
    this.log(LogLevel.DEBUG, message, data);
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }

  saveLogs(filepath: string) {
    const fs = require('fs');
    fs.writeFileSync(filepath, JSON.stringify(this.logs, null, 2));
    this.info(`Logs saved to ${filepath}`);
  }
}

export default Logger;
