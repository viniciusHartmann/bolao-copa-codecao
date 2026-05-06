import db from '../database/db';

type MatchResult = 'TEAM1' | 'TEAM2' | 'DRAW';
type SpecialCard = 'DOUBLE' | 'PASS' | 'FOLLOW' | null;

const BASE_POINTS = 1;

export const calculatePoints = (
  prediction: MatchResult,
  result: MatchResult,
  specialCard: SpecialCard,
  followedBetPoints: number | null = null,
): number => {
  if (specialCard === 'PASS') return BASE_POINTS;
  if (specialCard === 'FOLLOW') return followedBetPoints ?? 0;

  const correct = prediction === result;
  if (specialCard === 'DOUBLE') return correct ? BASE_POINTS * 2 : -(BASE_POINTS * 2);
  return correct ? BASE_POINTS : 0;
};

export const processMatchBets = async (
  matchId: string,
  groupId: string,
  result: MatchResult,
): Promise<void> => {
  // Identifica o líder atual do grupo (maior pontuação)
  const leaderResult = await db.query(
    `SELECT user_id, total_points FROM group_members
     WHERE group_id = $1
     ORDER BY total_points DESC
     LIMIT 1`,
    [groupId],
  );
  const leader = leaderResult.rows.length > 0 ? leaderResult.rows[0] : null;

  const betsResult = await db.query(
    `SELECT * FROM bets WHERE match_id = $1 AND group_id = $2`,
    [matchId, groupId],
  );
  const bets = betsResult.rows;

  const followBets = bets.filter((b) => b.special_card === 'FOLLOW');
  const normalBets = bets.filter((b) => b.special_card !== 'FOLLOW');

  const resolvedPoints = new Map<string, number>();

  for (const bet of normalBets) {
    const points = calculatePoints(bet.prediction, result, bet.special_card as SpecialCard);
    resolvedPoints.set(bet.user_id, points);

    await db.query('UPDATE bets SET points = $1 WHERE id = $2', [points, bet.id]);
    await db.query(
      'UPDATE group_members SET total_points = total_points + $1 WHERE user_id = $2 AND group_id = $3',
      [points, bet.user_id, groupId],
    );
  }

  for (const bet of followBets) {
    const followedPoints = bet.follow_user_id
      ? (resolvedPoints.get(bet.follow_user_id) ?? 0)
      : 0;

    const points = calculatePoints(bet.prediction, result, 'FOLLOW', followedPoints);
    resolvedPoints.set(bet.user_id, points);

    await db.query('UPDATE bets SET points = $1 WHERE id = $2', [points, bet.id]);
    await db.query(
      'UPDATE group_members SET total_points = total_points + $1 WHERE user_id = $2 AND group_id = $3',
      [points, bet.user_id, groupId],
    );
  }

  // Regra especial: se o líder errou a aposta, perde TODOS os pontos
  if (leader && leader.total_points > 0) {
    const leaderBet = bets.find((b) => b.user_id === leader.user_id);
    if (leaderBet) {
      const leaderPoints = resolvedPoints.get(leader.user_id);
      // Se pontuação <= 0 significa que errou (0 = erro normal, negativo = dobro errado)
      if (leaderPoints !== undefined && leaderPoints <= 0) {
        // Zera todos os pontos do líder
        await db.query(
          'UPDATE group_members SET total_points = 0 WHERE user_id = $1 AND group_id = $2',
          [leader.user_id, groupId],
        );
      }
    }
  }
};

export type { Bet };
