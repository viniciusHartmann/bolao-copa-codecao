import { Router } from 'express';
import { placeBet, getGroupBets, getMyBets } from '../controllers/bet.controller';
import { authenticate } from '../middleware/auth.middleware';

export const betRouter = Router();

betRouter.use(authenticate);

betRouter.post('/', placeBet);
betRouter.get('/me', getMyBets);
betRouter.get('/group/:groupId', getGroupBets);
