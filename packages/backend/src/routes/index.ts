import { Router } from 'express';
import { authRouter } from './auth.routes';
import { groupRouter } from './group.routes';
import { matchRouter } from './match.routes';
import { betRouter } from './bet.routes';
import { rankingRouter } from './ranking.routes';

export const router = Router();

router.use('/auth', authRouter);
router.use('/groups', groupRouter);
router.use('/matches', matchRouter);
router.use('/bets', betRouter);
router.use('/ranking', rankingRouter);
