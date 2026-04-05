import { Queue, Worker } from 'bullmq';
import logger from '../utils/logger.js';

const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
};

// 1. Initialize our dedicated Background Queue
export const emailQueue = new Queue('email-queue', { connection });

// 2. Initialize the Consumer Worker that actively pulls from the Queue array
const emailWorker = new Worker('email-queue', async job => {
  logger.info(`Initiating Background execution: Job #${job.id} [${job.name}]`);
  
  if (job.name === 'send-order-confirmation') {
    const { userEmail, orderId } = job.data;
    
    // (Replace the mathematical timeout below with actual AWS SES / SendGrid logic)
    await new Promise(resolve => setTimeout(resolve, 2000)); 
    
    logger.info(`✅ Order confirmation perfectly dispatched asynchronously to ${userEmail} for Order ID: ${orderId}`);
  }
}, { connection });


emailWorker.on('completed', job => {
  logger.debug(`Background Job ${job.id} succeeded.`);
});

emailWorker.on('failed', (job, err) => {
  logger.error(`Background Job ${job.id} strictly failed. Error logs: ${err.message}`);
});
