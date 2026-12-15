const { TIME_PER_QUESTION, SCORING } = require('../../config/constants');

function calculateScore(latencyMs, difficulty, isCorrect, module) {
    if (!isCorrect) return 0;
    
    // Get base and max bonus
    const { P_BASE, P_BONUS_MAX, LAMBDA } = SCORING;
    
    // Time tolerance formula constraint
    const lambda = LAMBDA[difficulty] || 0.04;
    const latencySec = latencyMs / 1000;
    
    // Exponential decay formula
    const bonus = P_BONUS_MAX * Math.exp(-lambda * latencySec);
    
    // Calculate final, ensure no negative scores if decay gets extreme
    const finalScore = P_BASE + bonus;
    
    return Math.max(0, Math.round(finalScore * 100) / 100);
}

module.exports = {
    calculateScore
};
