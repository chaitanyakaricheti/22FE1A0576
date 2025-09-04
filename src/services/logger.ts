import { LogEntry } from '../types';

/**
 * Logging Middleware for URL Shortener Application
 * 
 * This is a critical component for building robust and observable
 * applications. While the logging framework, we encourage you to implement 
 * the entire lifecycle of significant events within your application – from 
 * successful operations to warnings, informational messages, and debugging 
 * details. Think of logs as the narrative of your application's execution!
 * 
 * The logging middleware must be a reusable package.
 */

class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Write a reusable function that makes an API call to the Test Server each time the function is
   * called that matches the below structure:
   * Log(stack, level, package, message)
   */
  public log(
    stack: string,
    level: 'info' | 'error' | 'fatal' | 'debug' | 'warn',
    packageName: string,
    message: string
  ): LogEntry {
    const timestamp = new Date().toISOString();
    
    const logEntry: LogEntry = {
      timestamp,
      stack,
      level,
      package: packageName,
      message
    };

    // Store log locally
    this.logs.push(logEntry);

    // Format log message for console
    const logMessage = `[${level.toUpperCase()}] ${timestamp} - ${packageName}: ${message}`;
    
    // Console output based on log level
    switch (level) {
      case 'error':
      case 'fatal':
        console.error(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      case 'debug':
        console.debug(logMessage);
        break;
      case 'info':
      default:
        console.log(logMessage);
        break;
    }

    // In a real implementation, you would also send this to your logging service
    this.sendToLoggingService(logEntry);

    return logEntry;
  }

  /**
   * Send log to external logging service (Test Server)
   * This is where you would integrate with the backend logging endpoint
   */
  private async sendToLoggingService(logEntry: LogEntry): Promise<void> {
    try {
      // Example API call to logging service
      // Replace with actual logging endpoint from your test server
      const response = await fetch('http://20.244.56.144/evaluation-service/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(logEntry)
      });

      if (!response.ok) {
        // If logging service fails, at least keep console logs
        console.warn('Failed to send log to external service:', response.statusText);
      }
    } catch (error) {
      // Don't let logging failures break the application
      console.warn('Logging service unavailable:', error);
    }
  }

  /**
   * Get all logs (for debugging purposes)
   */
  public getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Clear logs
   */
  public clearLogs(): void {
    this.logs = [];
  }

  /**
   * Convenience methods for different log levels
   */
  public info(stack: string, packageName: string, message: string): LogEntry {
    return this.log(stack, 'info', packageName, message);
  }

  public error(stack: string, packageName: string, message: string): LogEntry {
    return this.log(stack, 'error', packageName, message);
  }

  public fatal(stack: string, packageName: string, message: string): LogEntry {
    return this.log(stack, 'fatal', packageName, message);
  }

  public warn(stack: string, packageName: string, message: string): LogEntry {
    return this.log(stack, 'warn', packageName, message);
  }

  public debug(stack: string, packageName: string, message: string): LogEntry {
    return this.log(stack, 'debug', packageName, message);
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Example usage comments from requirements:
// If an error occurs in your application's handler due to a data type mismatch
// log("backend", "error", "handlerName", "expected string, received bool")

// If an error occurs in your application's db layer  
// log("backend", "fatal", "db", "Critical database connection failure.")