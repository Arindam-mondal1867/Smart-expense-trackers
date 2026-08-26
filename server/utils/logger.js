const colors = {
  reset: '\x1b[0m',
  info: '\x1b[36m',    // Cyan
  success: '\x1b[32m', // Green
  warn: '\x1b[33m',    // Yellow
  error: '\x1b[31m',   // Red
  dim: '\x1b[2m',
};

const formatMessage = (level, msg, color) => {
  const timestamp = new Date().toISOString();
  return `${colors.dim}[${timestamp}]${colors.reset} ${color}[${level.toUpperCase()}]${colors.reset} ${msg}`;
};

const logger = {
  info: (msg, meta = '') => {
    console.log(formatMessage('info', msg, colors.info), meta ? meta : '');
  },
  success: (msg, meta = '') => {
    console.log(formatMessage('success', msg, colors.success), meta ? meta : '');
  },
  warn: (msg, meta = '') => {
    console.warn(formatMessage('warn', msg, colors.warn), meta ? meta : '');
  },
  error: (msg, error = '') => {
    console.error(formatMessage('error', msg, colors.error), error ? error : '');
  },
};

module.exports = logger;
