const redis = require('../database/redis');

async function acquireAnswerLock(userId, questionId) {
    const key = `lock:answer:${userId}:${questionId}`;
    // SETNX Equivalent using Upstash Redis syntax
    // set with nx: true sets only if not exists. ex: 5 specifies 5 seconds TTL
    const acquired = await redis.set(key, '1', { nx: true, ex: 5 });
    return acquired !== null;
}

module.exports = {
    acquireAnswerLock
};
