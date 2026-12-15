const { Redis } = require('@upstash/redis');
const { UPSTASH_REDIS_URL, UPSTASH_REDIS_TOKEN } = require('../config');

if (!UPSTASH_REDIS_URL || !UPSTASH_REDIS_TOKEN) {
  throw new Error('Upstash Redis credentials are not provided.');
}

const redis = new Redis({
  url: UPSTASH_REDIS_URL,
  token: UPSTASH_REDIS_TOKEN,
});

module.exports = redis;
