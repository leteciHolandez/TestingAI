export interface Participant {
  id: string;
  name: string;
  vote: string | null;
  hasVoted: boolean;
  joinedAt: string;
  isAdmin: boolean;
}
