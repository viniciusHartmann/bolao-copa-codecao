import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import https from 'https';
import db from '../database/db';
import { createError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';
import { processMatchBets } from '../services/bet.service';

type MatchResult = 'TEAM1' | 'TEAM2' | 'DRAW';

const createMatchSchema = z.object({
  team1: z.string().min(1),
  team2: z.string().min(1),
  flag1: z.string().optional(),
  flag2: z.string().optional(),
  matchDate: z.string().datetime(),
  stage: z.string().optional(),
});

const updateResultSchema = z.object({
  result: z.enum(['TEAM1', 'TEAM2', 'DRAW']),
  groupId: z.string(),
});

export const createMatch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createMatchSchema.parse(req.body);

    const matchId = crypto.randomUUID();
    const result = await db.query(
      `INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [matchId, data.team1, data.team2, data.flag1 ?? null, data.flag2 ?? null, new Date(data.matchDate).toISOString(), data.stage ?? 'Fase de grupos'],
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

export const getMatches = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await db.query('SELECT * FROM matches ORDER BY match_date ASC');
    const matches = result.rows.map((row: any) => ({
      id: row.id,
      team1: row.team1,
      team2: row.team2,
      flag1: row.flag1,
      flag2: row.flag2,
      matchDate: row.match_date,
      stage: row.stage,
      result: row.result,
      status: row.status,
    }));
    res.json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
};

export const getMatchById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { matchId } = req.params;
    const result = await db.query('SELECT * FROM matches WHERE id = $1', [matchId]);
    if (result.rows.length === 0) throw createError('Partida não encontrada', 404);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const updateMatchResult = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { matchId } = req.params;
    const { result, groupId } = updateResultSchema.parse(req.body);

    const matchResult = await db.query('SELECT * FROM matches WHERE id = $1', [matchId]);
    if (matchResult.rows.length === 0) throw createError('Partida não encontrada', 404);
    if (matchResult.rows[0].status === 'FINISHED') throw createError('Esta partida já foi finalizada', 400);

    const updated = await db.query(
      `UPDATE matches SET result = $1, status = 'FINISHED' WHERE id = $2 RETURNING *`,
      [result, matchId],
    );

    await processMatchBets(matchId, groupId, result as MatchResult);

    res.json({ success: true, data: updated.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) return next(createError(error.errors[0].message, 400));
    next(error);
  }
};

/** Fetch helper using native https */
function fetchJson(url: string, headers: Record<string, string> = {}): Promise<any> {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      headers,
    };
    const req = https.get(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error('Invalid JSON response')); }
      });
    });
    req.on('error', reject);
  });
}

/**
 * Sync matches from API-Football v3 (World Cup 2026).
 * Requires API_FOOTBALL_KEY in .env (get free at https://www.api-football.com/)
 * Free tier: 100 requests/day
 */
export const syncMatchesFromAPI = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const apiKey = process.env.API_FOOTBALL_KEY;
    if (!apiKey) throw createError('API_FOOTBALL_KEY não configurada no .env', 500);

    // League 1 = World Cup, season 2026
    const data = await fetchJson(
      'https://v3.football.api-sports.io/fixtures?league=1&season=2026',
      { 'x-apisports-key': apiKey },
    );

    if (!data.response || !Array.isArray(data.response)) {
      throw createError('Resposta inválida da API de futebol', 502);
    }

    let inserted = 0;
    let updated = 0;

    for (const fixture of data.response) {
      const team1 = fixture.teams?.home?.name || 'TBD';
      const team2 = fixture.teams?.away?.name || 'TBD';
      const flag1 = fixture.teams?.home?.logo || null;
      const flag2 = fixture.teams?.away?.logo || null;
      const matchDate = fixture.fixture?.date || null;
      const fixtureId = String(fixture.fixture?.id || '');

      // Map round to stage
      const round = fixture.league?.round || 'Fase de grupos';
      const stage = round;

      // Map API status to our status
      const apiStatus = fixture.fixture?.status?.short || 'NS';
      let status = 'SCHEDULED';
      if (['1H', '2H', 'HT', 'ET', 'P', 'BT', 'LIVE'].includes(apiStatus)) status = 'IN_PROGRESS';
      else if (['FT', 'AET', 'PEN'].includes(apiStatus)) status = 'FINISHED';

      // Determine result if finished
      let result: string | null = null;
      if (status === 'FINISHED') {
        const homeGoals = fixture.goals?.home ?? 0;
        const awayGoals = fixture.goals?.away ?? 0;
        if (homeGoals > awayGoals) result = 'TEAM1';
        else if (awayGoals > homeGoals) result = 'TEAM2';
        else result = 'DRAW';
      }

      if (!matchDate) continue;

      // Check if match already exists (by external_id or teams + date)
      const existing = await db.query(
        'SELECT id FROM matches WHERE team1 = $1 AND team2 = $2 AND match_date = $3',
        [team1, team2, matchDate],
      );

      if (existing.rows.length > 0) {
        await db.query(
          'UPDATE matches SET status = $1, result = $2, flag1 = $3, flag2 = $4 WHERE id = $5',
          [status, result, flag1, flag2, existing.rows[0].id],
        );
        updated++;
      } else {
        const matchId = crypto.randomUUID();
        await db.query(
          `INSERT INTO matches (id, team1, team2, flag1, flag2, match_date, stage, status, result)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [matchId, team1, team2, flag1, flag2, matchDate, stage, status, result],
        );
        inserted++;
      }
    }

    res.json({
      success: true,
      data: { message: `Sincronização concluída: ${inserted} novos, ${updated} atualizados.`, total: data.response.length },
    });
  } catch (error) {
    next(error);
  }
};
