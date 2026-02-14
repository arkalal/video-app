const redisConnection = {
  host: process.env.UPSTASH_REDIS_ENDPOINT,
  port: 6379,
  password: process.env.UPSTASH_REDIS_PASSWORD,
  tls: {},
};

export default redisConnection;
