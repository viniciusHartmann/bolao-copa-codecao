import { Router } from 'express';
import { getGroupRanking } from '../controllers/ranking.controller';
import { authenticate } from '../middleware/auth.middleware';

export const rankingRouter = Router();

rankingRouter.use(authenticate);

rankingRouter.get('/group/:groupId', getGroupRanking);
