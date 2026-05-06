import { Response, NextFunction } from 'express';
import { z } from 'zod';
import crypto from 'crypto';
import db, { sqlite } from '../database/db';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const createGroupSchema = z.object({
  name: z.string().min(3, 'Nome do grupo deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
});

const joinGroupSchema = z.object({
  code: z.string().length(8, 'Código inválido'),
});

const generateCode = (): string =>
  crypto.randomBytes(4).toString('hex').toUpperCase();

export const createGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createGroupSchema.parse(req.body);
    const userId = req.user!.id;

    const group = sqlite.transaction(() => {
      const groupId = crypto.randomUUID();
      const memberId = crypto.randomUUID();

      const created = sqlite.prepare(
        `INSERT INTO groups (id, name, description, code, owner_id)
         VALUES (?, ?, ?, ?, ?)
         RETURNING id, name, description, code, owner_id, created_at`,
      ).get(groupId, data.name, data.description ?? null, generateCode(), userId);

      sqlite.prepare(
        'INSERT INTO group_members (id, user_id, group_id) VALUES (?, ?, ?)',
      ).run(memberId, userId, groupId);

      return created;
    })();

    res.status(201).json({ success: true, data: group });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const joinGroup = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { code } = joinGroupSchema.parse(req.body);
    const userId = req.user!.id;

    const groupResult = await db.query('SELECT * FROM groups WHERE code = $1 LIMIT 1', [code]);
    if (groupResult.rows.length === 0) throw createError('Grupo não encontrado com este código', 404);
    const group = groupResult.rows[0];

    const memberResult = await db.query(
      'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, group.id],
    );
    if (memberResult.rows.length > 0) throw createError('Você já é membro deste grupo', 409);

    const memberId = crypto.randomUUID();
    await db.query('INSERT INTO group_members (id, user_id, group_id) VALUES ($1, $2, $3)', [memberId, userId, group.id]);

    res.json({ success: true, data: { message: `Bem-vindo ao grupo "${group.name}"!`, group } });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const getMyGroups = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const result = await db.query(
      `SELECT
         g.id, g.name, g.description, g.code, g.owner_id, g.created_at,
         gm.used_double_card, gm.used_pass_card, gm.used_follow_card, gm.total_points,
         (SELECT COUNT(*) FROM group_members gm2 WHERE gm2.group_id = g.id) AS member_count,
         (g.owner_id = $1) AS is_owner
       FROM groups g
       JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = $1
       ORDER BY g.created_at DESC`,
      [userId],
    );

    const groups = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      code: row.code,
      ownerId: row.owner_id,
      createdAt: row.created_at,
      usedDoubleCard: !!row.used_double_card,
      usedPassCard: !!row.used_pass_card,
      usedFollowCard: !!row.used_follow_card,
      totalPoints: row.total_points,
      isOwner: !!row.is_owner,
      _count: { members: Number(row.member_count) },
    }));

    res.json({ success: true, data: groups });
  } catch (error) {
    next(error);
  }
};

export const getGroupById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.id;

    const memberCheck = await db.query(
      'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, groupId],
    );
    if (memberCheck.rows.length === 0) throw createError('Você não faz parte deste grupo', 403);

    const groupResult = await db.query('SELECT * FROM groups WHERE id = $1', [groupId]);
    if (groupResult.rows.length === 0) throw createError('Grupo não encontrado', 404);

    const membersResult = await db.query(
      `SELECT gm.*, u.id AS user_id, u.name, u.nickname
       FROM group_members gm
       JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = $1
       ORDER BY gm.total_points DESC`,
      [groupId],
    );

    const group = {
      ...groupResult.rows[0],
      members: membersResult.rows.map((m) => ({
        id: m.id,
        userId: m.user_id,
        totalPoints: m.total_points,
        usedDoubleCard: !!m.used_double_card,
        usedPassCard: !!m.used_pass_card,
        usedFollowCard: !!m.used_follow_card,
        user: { id: m.user_id, name: m.name, nickname: m.nickname },
      })),
    };

    res.json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

export const getGroupMembers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.id;

    const memberCheck = await db.query(
      'SELECT id FROM group_members WHERE user_id = $1 AND group_id = $2',
      [userId, groupId],
    );
    if (memberCheck.rows.length === 0) throw createError('Você não faz parte deste grupo', 403);

    const result = await db.query(
      `SELECT gm.id, gm.user_id, gm.group_id, gm.total_points,
              gm.used_double_card, gm.used_pass_card, gm.used_follow_card,
              u.name, u.nickname
       FROM group_members gm
       JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = $1
       ORDER BY gm.total_points DESC`,
      [groupId],
    );

    const members = result.rows.map((m) => ({
      id: m.id,
      userId: m.user_id,
      groupId: m.group_id,
      totalPoints: m.total_points,
      usedDoubleCard: !!m.used_double_card,
      usedPassCard: !!m.used_pass_card,
      usedFollowCard: !!m.used_follow_card,
      user: { id: m.user_id, name: m.name, nickname: m.nickname },
    }));

    res.json({ success: true, data: members });
  } catch (error) {
    next(error);
  }
};
