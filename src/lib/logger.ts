/**
 * Centralized logger utility for the application
 * Handles logging based on environment and log level
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LoggerOptions {
  /** Display prefix for log messages */
  prefix?: string;
  /** Force logging in all environments if true */
  forceLogging?: boolean;
}

/**
 * Creates a logger instance that respects production environment settings
 */
export const createLogger = (options: LoggerOptions = {}) => {
  const { prefix = '', forceLogging = false } = options;
  
  // Check if we're in production
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Only log in development unless forced
  const shouldLog = !isProduction || forceLogging;
  
  // Create log prefix if specified
  const logPrefix = prefix ? `[${prefix}] ` : '';
  
  return {
    /**
     * Debug level logging - only shown in development
     */
    debug: (...args: any[]) => {
      if (shouldLog) {
        console.log(`${logPrefix}DEBUG:`, ...args);
      }
    },
    
    /**
     * Info level logging - only shown in development
     */
    info: (...args: any[]) => {
      if (shouldLog) {
        console.info(`${logPrefix}INFO:`, ...args);
      }
    },
    
    /**
     * Warning level logging - shown in all environments, but with limited info in production
     */
    warn: (...args: any[]) => {
      if (isProduction && !forceLogging) {
        // In production, don't log the details
        console.warn(`${logPrefix}WARNING: An operation produced a warning`);
      } else {
        console.warn(`${logPrefix}WARNING:`, ...args);
      }
    },
    
    /**
     * Error level logging - shown in all environments, but with limited info in production
     */
    error: (...args: any[]) => {
      if (isProduction && !forceLogging) {
        // In production, don't log the full error details that might contain sensitive info
        const errorMessage = args[0] instanceof Error ? 'An error occurred' : 'Operation failed';
        console.error(`${logPrefix}ERROR: ${errorMessage}`);
      } else {
        console.error(`${logPrefix}ERROR:`, ...args);
      }
    }
  };
};

// Default application logger
export const logger = createLogger();

// Create specific loggers for different parts of the application
export const authLogger = createLogger({ prefix: 'Auth' });
export const dbLogger = createLogger({ prefix: 'Database' });
export const apiLogger = createLogger({ prefix: 'API' });
export const fileLogger = createLogger({ prefix: 'Files' }); 