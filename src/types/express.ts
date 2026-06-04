import type { Request } from 'express';

export interface UserJwtPayload {
  id: number;
  username: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserJwtPayload;
}