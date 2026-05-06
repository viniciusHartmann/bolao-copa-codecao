export type MatchResult = 'TEAM1' | 'TEAM2' | 'DRAW';
export type MatchStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED';
export type SpecialCard = 'DOUBLE' | 'PASS' | 'FOLLOW';

export interface User {
  id: string;
  name: string;
  nickname: string;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  code: string;
  ownerId: string;
  createdAt: string;
  _count?: { members: number };
  isOwner?: boolean;
  usedDoubleCard?: boolean;
  usedPassCard?: boolean;
  usedFollowCard?: boolean;
  totalPoints?: number;
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  totalPoints: number;
  usedDoubleCard: boolean;
  usedPassCard: boolean;
  usedFollowCard: boolean;
  user: { id: string; name: string; nickname: string };
}

export interface Match {
  id: string;
  team1: string;
  team2: string;
  flag1?: string;
  flag2?: string;
  matchDate: string;
  stage: string;
  result?: MatchResult;
  status: MatchStatus;
}

export interface Bet {
  id: string;
  userId: string;
  matchId: string;
  groupId: string;
  prediction: MatchResult;
  specialCard?: SpecialCard;
  followUserId?: string;
  points?: number;
  createdAt: string;
  match?: Match;
  group?: { id: string; name: string };
  followUser?: { id: string; name: string; nickname: string };
  user?: { id: string; name: string; nickname: string };
}

export interface RankingEntry {
  position: number;
  userId: string;
  name: string;
  nickname: string;
  totalPoints: number;
  usedDoubleCard: boolean;
  usedPassCard: boolean;
  usedFollowCard: boolean;
  isMe: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
