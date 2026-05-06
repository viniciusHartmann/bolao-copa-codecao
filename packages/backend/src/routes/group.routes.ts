import { Router } from 'express';
import {
  createGroup,
  joinGroup,
  getMyGroups,
  getGroupById,
  getGroupMembers,
} from '../controllers/group.controller';
import { authenticate } from '../middleware/auth.middleware';

export const groupRouter = Router();

groupRouter.use(authenticate);

groupRouter.post('/', createGroup);
groupRouter.post('/join', joinGroup);
groupRouter.get('/', getMyGroups);
groupRouter.get('/:groupId', getGroupById);
groupRouter.get('/:groupId/members', getGroupMembers);
