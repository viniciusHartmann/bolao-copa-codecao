import { Router } from 'express';
import {
  createMatch,
  getMatches,
  getMatchById,
  updateMatchResult,
  syncMatchesFromAPI,
} from '../controllers/match.controller';
import { authenticate } from '../middleware/auth.middleware';

export const matchRouter = Router();

matchRouter.use(authenticate);

matchRouter.get('/', getMatches);
matchRouter.get('/:matchId', getMatchById);
matchRouter.post('/', createMatch);
matchRouter.post('/sync', syncMatchesFromAPI);
matchRouter.patch('/:matchId/result', updateMatchResult);
