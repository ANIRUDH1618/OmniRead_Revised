import logger from '../utils/logger.js';

export default function requestLogger(req, res, next) {
    const startedAt = Date.now();

    res.on('finish', () => {
        const durationMs = Date.now() - startedAt;
        const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

        logger[level]('api request', {
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            durationMs
        });
    });

    next();
}
