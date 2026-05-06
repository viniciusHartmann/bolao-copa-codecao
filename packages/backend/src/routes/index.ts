import { Router } from 'express';
import { authRouter } from '../routes/auth.routes';
import { groupRouter } from '../routes/group.routes';
import { matchRouter } from '../routes/match.routes';
import { betRouter } from '../routes/bet.routes';
import { rankingRouter } from '../routes/ranking.routes';

export const router = Router();

router.use('/auth', authRouter);
router.use('/groups', groupRouter);
router.use('/matches', matchRouter);
router.use('/bets', betRouter);
router.use('/ranking', rankingRouter);
