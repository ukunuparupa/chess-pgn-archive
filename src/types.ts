export interface ChessComPlayer {
  username?: string;
  rating?: number;
  result?: string;
}

export interface ChessComAccuracies {
  white?: number;
  black?: number;
}

export interface ChessComGame {
  url?: string;
  pgn?: string;
  time_control?: string;
  end_time?: number;
  rated?: boolean;
  time_class?: string;
  rules?: string;
  white: ChessComPlayer;
  black: ChessComPlayer;
  accuracies?: ChessComAccuracies;
}

export interface ChessComArchivesResponse {
  archives?: string[];
}

export interface ChessComMonthlyGamesResponse {
  games?: ChessComGame[];
}

export type GameOutcome = 'win' | 'draw' | 'loss';

export interface GameMarkdownFile {
  filename: string;
  content: string;
}
