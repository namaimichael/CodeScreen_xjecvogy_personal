import express from 'express';
import os from 'os';
import Redis from 'ioredis';

const app = express();
const port = 3000;

// Dynamic Redis host resolution
// Priority:
// 1. REDIS_HOST env var (Docker Compose sets this to "redis")
// 2. localhost (for Kubernetes sidecar container setup)
const redisHost = process.env.REDIS_HOST || '127.0.0.1';

const redis = new Redis({
  host: redisHost,
  port: 6379
});

app.get('/', async (req, res) => {
  try {
    await redis.incr('hits');
    const hits = await redis.get('hits');
    res.json({
      hits: parseInt(hits),
      hostName: os.hostname(),
      success: true
    });
  } catch (error) {
    console.error('Redis error:', error);
    res.status(500).json({ success: false, error: 'Redis connection failed' });
  }
});

app.listen(port, () => {
  console.log(`App running on port ${port}`);
});