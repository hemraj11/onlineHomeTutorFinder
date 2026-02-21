const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const getTimestamp = () => {
  return new Date().toISOString();
};

const logger = {
  info: (message, data = '') => {
    console.log(
      `${colors.cyan}[INFO]${colors.reset} ${getTimestamp()} - ${message}`,
      data
    );
  },

  success: (message, data = '') => {
    console.log(
      `${colors.green}[SUCCESS]${colors.reset} ${getTimestamp()} - ${message}`,
      data
    );
  },

  warn: (message, data = '') => {
    console.log(
      `${colors.yellow}[WARN]${colors.reset} ${getTimestamp()} - ${message}`,
      data
    );
  },

  error: (message, data = '') => {
    console.log(
      `${colors.red}[ERROR]${colors.reset} ${getTimestamp()} - ${message}`,
      data
    );
  },

  debug: (message, data = '') => {
    if (process.env.NODE_ENV === 'development') {
      console.log(
        `${colors.blue}[DEBUG]${colors.reset} ${getTimestamp()} - ${message}`,
        data
      );
    }
  },
};

export default logger;
