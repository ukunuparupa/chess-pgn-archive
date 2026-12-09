import { CONFIG } from './config';
import type {
  ChessComArchivesResponse,
  ChessComGame,
  ChessComMonthlyGamesResponse,
  GameOutcome,
} from './types';

const DRAW_RESULTS: readonly string[] = [
  'agreed',
  'repetition',
  'stalemate',
  'insufficient',
  '50move',
  'timevsinsufficient',
];

export function fetchJson<T>(url: string): T | null {
  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { 'User-Agent': CONFIG.USER_AGENT },
    muteHttpExceptions: true,
  });
  const code = res.getResponseCode();
  if (code !== 200) {
    Logger.log(`HTTP ${code}: ${url}`);
    return null;
  }
  return JSON.parse(res.getContentText()) as T;
}

export function fetchArchiveUrls(username: string): string[] {
  const archivesUrl = `https://api.chess.com/pub/player/${username.toLowerCase()}/games/archives`;
  const data = fetchJson<ChessComArchivesResponse>(archivesUrl);
  if (!data || !Array.isArray(data.archives)) {
    return [];
  }
  return data.archives;
}

export function fetchMonthlyGames(archiveUrl: string): ChessComGame[] {
  const data = fetchJson<ChessComMonthlyGamesResponse>(archiveUrl);
  if (!data || !Array.isArray(data.games)) {
    return [];
  }
  return data.games;
}

export function shouldSaveGame(game: ChessComGame): boolean {
  if (!game.pgn) return false;

  const timeClass = (game.time_class || '').toLowerCase();
  if (!CONFIG.TARGET_TIME_CLASSES.includes(timeClass)) return false;

  if (CONFIG.ONLY_STANDARD_CHESS && game.rules && game.rules !== 'chess') {
    return false;
  }

  if (CONFIG.ONLY_RATED && game.rated === false) {
    return false;
  }

  // 念のため相手ユーザー名に明らかなボット表記がある場合も除外
  const meLower = CONFIG.USERNAME.toLowerCase();
  const oppName = (
    (game.white.username || '').toLowerCase() === meLower
      ? game.black.username || ''
      : game.white.username || ''
  ).toLowerCase();

  if (/(^bot$|[-_]bot$|^bot[-_])/.test(oppName)) {
    return false;
  }

  return true;
}

export function normalizeOutcome(result: string): GameOutcome {
  if (result === 'win') return 'win';
  if (DRAW_RESULTS.includes(result)) return 'draw';
  return 'loss';
}
