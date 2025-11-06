export function calculateElo(playerElo: number, opponentElo: number, score: number): number {
    // score = 1 win, 0 draw 0.5, 0 loss
    const K = 32;
    const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
    return Math.round(playerElo + K * (score - expected));
}
