export interface IComment {
  id: number;
  user_id: number;
  anime_id: number;
  text: string;
  created_at: Date;
}

export interface ICommentWithUser {
  id: number;
  text: string;
  created_at: string;
  username: string;
}

export interface GetCommentsResponse {
  hasCommented: boolean;
  comments: Omit<ICommentWithUser, 'user_id'>[];
}