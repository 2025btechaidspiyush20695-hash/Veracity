import { createClient } from 'redis';
import logger from '../utils/logger.js';

let redisClient;

export const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    logger.warn('REDIS_URL not found. In-memory caching logic bypassed permanently.');
    return null;
  }

  try {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.on('error', (err) => logger.error('Redis Connection Fatal Error', err));
    
    await redisClient.connect();
    logger.info('Redis Server perfectly interconnected for sub-millisecond caching.');
    return redisClient;
  } catch (error) {
    logger.error('Could not handshake with Redis', error);
    return null;
  }
};

/**
 * Intelligent Express Middleware for native route caching
 * @param {number} ttl - Time configuration to live in seconds
 */
export const cacheRoute = (ttl) => async (req, res, next) => {
  // Graceful fallback if Redis isn't booted
  if (!redisClient || !redisClient.isReady) return next();

  // Establish a deterministic string key based on parameters
  const key = `cache:${req.originalUrl}`;
  
  try {
    const cachedResponse = await redisClient.get(key);
    
    if (cachedResponse) {
      logger.debug(`⚡ Cache HIT: ${key}`);
      return res.json(JSON.parse(cachedResponse)); // Reply instantly
    }
    
    logger.debug(`🐢 Cache MISS: ${key}`);
    
    // Intercept standard Express JSON responding mechanics
    // Save to memory cache right before sending the final data
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      redisClient.setEx(key, ttl, JSON.stringify(body));
      originalJson(body); 
    };
    
    next();
  } catch (error) {
    logger.error('Redis Cache Operation Error', error);
    next();
  }
};

export const clearCachePrefix = async (prefix) => {
  if (!redisClient || !redisClient.isReady) return;
  try {
    const keys = await redisClient.keys(`cache:${prefix}*`);
    if (keys.length > 0) {
      await redisClient.del(keys);
      logger.info(`🧹 Flushed ${keys.length} absolute cache keys for route prefix: ${prefix}`);
    }
  } catch (error) {
    logger.error('Redis Clear Cache Error', error);
  }
};
