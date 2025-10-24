/**
 * Logger utility for console logging with colors and timestamps
 */
export default class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  info(message: string, ...args: any[]): void {
    console.log(`[${this.getTimestamp()}] INFO:`, message, ...args);
  }

  success(message: string, ...args: any[]): void {
    console.log(`[${this.getTimestamp()}] SUCCESS:`, message, ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(`[${this.getTimestamp()}] WARN:`, message, ...args);
  }

  error(message: string, ...args: any[]): void {
    console.error(`[${this.getTimestamp()}] ERROR:`, message, ...args);
  }

  debug(message: string, ...args: any[]): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[${this.getTimestamp()}] DEBUG:`, message, ...args);
    }
  }
}
