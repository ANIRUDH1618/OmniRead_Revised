const formatDetails = (details = {}) => {
    const entries = Object.entries(details).filter(([, value]) => value !== undefined && value !== null);
    if (!entries.length) return '';

    return ` ${entries.map(([key, value]) => {
        if (value instanceof Error) return `${key}="${value.message}"`;
        if (typeof value === 'object') return `${key}=${JSON.stringify(value)}`;
        return `${key}="${value}"`;
    }).join(' ')}`;
};

const write = (level, message, details) => {
    const line = `[${new Date().toISOString()}] ${level.toUpperCase()} ${message}${formatDetails(details)}`;
    const target = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    target(line);
};

const logger = {
    info(message, details) {
        write('info', message, details);
    },
    warn(message, details) {
        write('warn', message, details);
    },
    error(message, details) {
        write('error', message, details);
    }
};

export default logger;
