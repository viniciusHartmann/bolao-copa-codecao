import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import db, { sqlite } from '../database/db';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

type SpecialCard = 'DOUBLE' | 'PASS' | 'FOLLOW';

const placeBetSchema = z.object({
  matchId: z.string(),
  groupId: z.string(),
  prediction: z.enum(['TEAM1', 'TEAM2', 'DRAW']),
  specialCard: z.enum(['DOUBLE', 'PASS', 'FOLLOW']).optional(),
  followUserId: z.string().optional(),
}).refine(
  (data) => data.specialCard !== 'FOLLOW' || !!data.followUserId,
  { message: 'followUserId é obrigatório ao usar a carta FOLLOW', path: ['followUserId'] },
);

const cardDbField: Record<SpecialCard, string> = {
  DOUBLE: 'used_double_card',
  PASS: 'used_pass_card',
  FOLLOW: 'used_follow_card',
};

const cardNames: Record<SpecialCard, string> = {
  DOUBLE: 'Dobro',
  PASS: 'Passar',
  FOLLOW: 'Acompanhar',
};

export const placeBet = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = placeBetSchema.parse(req.body);
    const userId = req.user!.id;

    const memberResult = await db.query(
      'SELECT * FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, data.groupId],
    );
    if (memberResult.rows.length === 0) throw createError('Você não faz parte deste grupo', 403);
    const member = memberResult.rows[0];

    const matchResult = await db.query('SELECT * FROM matches WHERE id = $1', [data.matchId]);
    if (matchResult.rows.length === 0) throw createError('Partida não encontrada', 404);
    if (matchResult.rows[0].status === 'FINISHED') throw createError('Esta partida já foi finalizada', 400);

    if (data.specialCard) {
      const field = cardDbField[data.specialCard];
      if (member[field]) {
        throw createError(
          `Você já usou a carta "${cardNames[data.specialCard]}" neste bolão. Cada carta pode ser usada apenas 1 vez.`,
          400,
        );
      }

      if (data.specialCard === 'FOLLOW' && data.followUserId) {
        if (data.followUserId === userId) throw createError('Você não pode acompanhar a si mesmo', 400);

        const followCheck = await db.query(
          'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
          [data.followUserId, data.groupId],
        );
        if (followCheck.rows.length === 0) throw createError('O apostador a ser seguido não faz parte deste grupo', 404);
      }
    }

    const existingBet = await db.query(
      'SELECT id FROM bets WHERE user_id = $1 AND match_id = $2 AND group_id = $3',
      [userId, data.matchId, data.groupId],
    );
    if (existingBet.rows.length > 0) throw createError('Você já apostou nesta partida neste grupo', 409);

    const betId = crypto.randomUUID();
    let bet: any;

    sqlite.transaction(() => {
      bet = sqlite.prepare(
        `INSERT INTO bets (id, user_id, match_id, group_id, prediction, special_card, follow_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         RETURNING *`,
      ).get(betId, userId, data.matchId, data.groupId, data.prediction, data.specialCard ?? null, data.followUserId ?? null);

      if (data.specialCard) {
        sqlite.prepare(
          `UPDATE group_members SET ${cardDbField[data.specialCard]} = 1
           WHERE user_id = ? AND group_id = ?`,
        ).run(userId, data.groupId);
      }
    })();

    res.status(201).json({ success: true, data: bet });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const getMyBets = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { groupId } = req.query;

    const query = groupId
      ? `SELECT b.*, m.team1, m.team2, m.match_date, m.stage, m.status AS match_status, m.result AS match_result,
                g.name AS group_name,
                fu.name AS follow_user_name, fu.nickname AS follow_user_nickname
         FROM bets b
         JOIN matches m ON m.id = b.match_id
         JOIN groups g ON g.id = b.group_id
         LEFT JOIN users fu ON fu.id = b.follow_user_id
         WHERE b.user_id = $1 AND b.group_id = $2
         ORDER BY b.created_at DESC`
      : `SELECT b.*, m.team1, m.team2, m.match_date, m.stage, m.status AS match_status, m.result AS match_result,
                g.name AS group_name,
                fu.name AS follow_user_name, fu.nickname AS follow_user_nickname
         FROM bets b
         JOIN matches m ON m.id = b.match_id
         JOIN groups g ON g.id = b.group_id
         LEFT JOIN users fu ON fu.id = b.follow_user_id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC`;

    const result = await db.query(query, groupId ? [userId, String(groupId)] : [userId]);

    const bets = result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      matchId: row.match_id,
      groupId: row.group_id,
      prediction: row.prediction,
      specialCard: row.special_card,
      followUserId: row.follow_user_id,
      points: row.points,
      createdAt: row.created_at,
      match: { team1: row.team1, team2: row.team2, matchDate: row.match_date, stage: row.stage, status: row.match_status, result: row.match_result },
      group: { name: row.group_name },
      followUser: row.follow_user_name ? { name: row.follow_user_name, nickname: row.follow_user_nickname } : null,
    }));

    res.json({ success: true, data: bets });
  } catch (error) {
    next(error);
  }
};

export const getGroupBets = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.id;

    const memberCheck = await db.query(
      'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, groupId],
    );
    if (memberCheck.rows.length === 0) throw createError('Você não faz parte deste grupo', 403);

    const result = await db.query(
      `SELECT b.*, u.name AS user_name, u.nickname AS user_nickname,
              m.team1, m.team2, m.match_date, m.stage, m.status AS match_status, m.result AS match_result,
              fu.name AS follow_user_name, fu.nickname AS follow_user_nickname
       FROM bets b
       JOIN users u ON u.id = b.user_id
       JOIN matches m ON m.id = b.match_id
       LEFT JOIN users fu ON fu.id = b.follow_user_id
       WHERE b.group_id = $1
       ORDER BY m.match_date ASC, b.created_at ASC`,
      [groupId],
    );

    const bets = result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      matchId: row.match_id,
      groupId: row.group_id,
      prediction: row.prediction,
      specialCard: row.special_card,
      followUserId: row.follow_user_id,
      points: row.points,
      createdAt: row.created_at,
      user: { id: row.user_id, name: row.user_name, nickname: row.user_nickname },
      match: { team1: row.team1, team2: row.team2, matchDate: row.match_date, stage: row.stage, status: row.match_status, result: row.match_result },
      followUser: row.follow_user_name ? { name: row.follow_user_name, nickname: row.follow_user_nickname } : null,
    }));

    res.json({ success: true, data: bets });
  } catch (error) {
    next(error);
  }
};
