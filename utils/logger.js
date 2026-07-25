// Centralized API Request Logger & Performance Diagnostic Tracker

class RequestLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 100;
  }

  log(category, action, details = {}) {
    const logEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      category, // 'AI' | 'DB' | 'AUTH'
      action,   // 'FETCH' | 'CACHE_HIT' | 'DEDUPLICATED' | 'RETRY' | 'SUCCESS' | 'ERROR' | 'QUEUED'
      details,
    };

    this.logs.unshift(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs.pop();
    }

    const prefix = `[API Optimizer] [${category}] [${action}]`;
    const latency = details.durationMs ? `(${details.durationMs}ms)` : '';
    console.log(`${prefix} ${details.summary || ''} ${latency}`.trim(), details);
    return logEntry;
  }

  getLogs() {
    return this.logs;
  }
}

export const logger = new RequestLogger();
