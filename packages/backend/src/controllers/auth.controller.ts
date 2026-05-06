import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import db from '../database/db';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  nickname: z
    .string()
    .min(3, 'Apelido deve ter pelo menos 3 caracteres')
    .max(20, 'Apelido deve ter no máximo 20 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Apelido só pode conter letras, números e _'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

const loginSchema = z.object({
  nickname: z.string().min(1, 'Apelido é obrigatório'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

const signToken = (user: { id: string; nickname: string }): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET não configurado');
  return jwt.sign(
    { id: user.id, nickname: user.nickname },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' },
  );
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await db.query(
      'SELECT id FROM users WHERE nickname = $1 LIMIT 1',
      [data.nickname],
    );
    if (existing.rows.length > 0) throw createError('Este apelido já está em uso', 409);

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const userId = crypto.randomUUID();

    const result = await db.query(
      `INSERT INTO users (id, name, nickname, password)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, nickname, created_at`,
      [userId, data.name, data.nickname, hashedPassword],
    );

    const user = result.rows[0];
    const token = signToken({ id: user.id, nickname: user.nickname });

    res.status(201).json({ success: true, data: { user, token } });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);

    const result = await db.query('SELECT * FROM users WHERE nickname = $1 LIMIT 1', [data.nickname]);
    const user = result.rows[0];
    if (!user) throw createError('Credenciais inválidas', 401);

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) throw createError('Credenciais inválidas', 401);

    const token = signToken({ id: user.id, nickname: user.nickname });
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, data: { user: userWithoutPassword, token } });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const userResult = await db.query(
      'SELECT id, name, nickname, created_at FROM users WHERE id = $1 LIMIT 1',
      [userId],
    );
    if (userResult.rows.length === 0) throw createError('Usuário não encontrado', 404);

    const groupsResult = await db.query(
      `SELECT g.id, g.name, g.code
       FROM groups g
       JOIN group_members gm ON gm.group_id = g.id
       WHERE gm.user_id = $1`,
      [userId],
    );

    res.json({ success: true, data: { ...userResult.rows[0], groups: groupsResult.rows } });
  } catch (error) {
    next(error);
  }
};
