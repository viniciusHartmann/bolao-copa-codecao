import { Response, NextFunction } from 'express';
import db from '../database/db';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

export const getGroupRanking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.id;

    const memberCheck = await db.query(
      'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, groupId],
    );
    if (memberCheck.rows.length === 0) throw createError('Você não faz parte deste grupo', 403);

    const result = await db.query(
      `SELECT gm.user_id, gm.total_points, gm.used_double_card, gm.used_pass_card, gm.used_follow_card,
              u.name, u.nickname
       FROM group_members gm
       JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = $1
       ORDER BY gm.total_points DESC`,
      [groupId],
    );

    const ranking = result.rows.map((m, index) => ({
      position: index + 1,
      userId: m.user_id,
      name: m.name,
      nickname: m.nickname,
      totalPoints: m.total_points,
      usedDoubleCard: !!m.used_double_card,
      usedPassCard: !!m.used_pass_card,
      usedFollowCard: !!m.used_follow_card,
      isMe: m.user_id === userId,
    }));

    res.json({ success: true, data: ranking });
  } catch (error) {
    next(error);
  }
};
