import { createClient } from 'redis';
import { logger } from './errorHandler';

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => logger.error('Redis Client Error', err));
redisClient.on('connect', () => logger.info('Redis Client Connected'));

export const connectRedis = async () => {
    try {
        await redisClient.connect();
    } catch (error) {
        logger.error('Could not connect to Redis', error);
    }
};

export { redisClient };
export default redisClient;
