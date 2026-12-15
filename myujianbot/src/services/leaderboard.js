const redis = require('../database/redis');

class LeaderboardService {
    async addScore(userId, moduleGroup, score) {
        // Global aggregate
        await redis.zincrby('leaderboard:global', score, userId);
        
        // Group aggregate (TPS / Literasi)
        if(moduleGroup) {
            await redis.zincrby(`leaderboard:group:${moduleGroup}`, score, userId);
        }
    }

    async getTopGlobal(limit = 10) {
        // ZRANGE with rev:true replaces deprecated ZREVRANGE
        // WITHSCORES returns array flat: [member1, score1, member2, score2]
        const data = await redis.zrange('leaderboard:global', 0, limit - 1, { rev: true, withScores: true });
        return this._formatArray(data);
    }
    
    async getTopGroup(group, limit = 10) {
        const data = await redis.zrange(`leaderboard:group:${group}`, 0, limit - 1, { rev: true, withScores: true });
        return this._formatArray(data);
    }

    async getUserRank(userId) {
        const rank = await redis.zrevrank('leaderboard:global', userId);
        const score = await redis.zscore('leaderboard:global', userId);
        // rank is 0-indexed, so add 1
        return {
            rank: rank !== null ? rank + 1 : 'Unranked',
            score: score ? parseFloat(score).toFixed(2) : 0
        };
    }

    _formatArray(flatArray) {
        const formatted = [];
        for (let i = 0; i < flatArray.length; i += 2) {
            formatted.push({
                member: flatArray[i],
                score: parseFloat(flatArray[i+1]).toFixed(2)
            });
        }
        return formatted;
    }
}

module.exports = new LeaderboardService();
