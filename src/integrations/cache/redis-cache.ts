type CacheEntry = { value: string; expiresAt: number };

const memoryCache = new Map<string, CacheEntry>();

let redisClient: import("ioredis").default | null = null;

async function getRedis(): Promise<import("ioredis").default | null> {
  if (!process.env.REDIS_URL) return null;
  if (redisClient) return redisClient;
  try {
    const { default: Redis } = await import("ioredis");
    redisClient = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 3 });
    return redisClient;
  } catch {
    return null;
  }
}

export async function cacheGet(key: string): Promise<string | null> {
  const redis = await getRedis();
  if (redis) return redis.get(key);

  const entry = memoryCache.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds = 300): Promise<void> {
  const redis = await getRedis();
  if (redis) {
    await redis.setex(key, ttlSeconds, value);
    return;
  }
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
}

export async function cacheDel(pattern: string): Promise<void> {
  const redis = await getRedis();
  if (redis) {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
    return;
  }
  for (const key of memoryCache.keys()) {
    if (key.includes(pattern.replace("*", ""))) memoryCache.delete(key);
  }
}
