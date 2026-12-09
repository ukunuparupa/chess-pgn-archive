import { normalizeOutcome } from './chesscom';
import { CONFIG } from './config';
import type { ChessComGame, GameMarkdownFile } from './types';

export function buildGameMarkdown(game: ChessComGame): GameMarkdownFile {
  const meLower = CONFIG.USERNAME.toLowerCase();
  const isWhite = (game.white.username || '').toLowerCase() === meLower;
  const mySide = isWhite ? game.white : game.black;
  const oppSide = isWhite ? game.black : game.white;

  const colorLabel = isWhite ? 'White' : 'Black';
  const colorShort = isWhite ? 'W' : 'B';
  const resultDetail = mySide.result || 'unknown';
  const outcome = normalizeOutcome(resultDetail);

  const endTimeSec = Number(game.end_time || 0);
  const endDate = new Date(endTimeSec * 1000);
  const dateForFile = Utilities.formatDate(endDate, CONFIG.TIMEZONE, 'yyyy-MM-dd_HHmm');
  const dateDisplay = Utilities.formatDate(endDate, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
  const dateOnly = Utilities.formatDate(endDate, CONFIG.TIMEZONE, 'yyyy-MM-dd');

  const gameId = (game.url || '').split('/').pop() || String(endTimeSec);
  const timeClass = (game.time_class || 'unknown').toLowerCase();

  const myAccuracy = game.accuracies
    ? (isWhite ? game.accuracies.white : game.accuracies.black) ?? null
    : null;
  const oppAccuracy = game.accuracies
    ? (isWhite ? game.accuracies.black : game.accuracies.white) ?? null
    : null;

  const filename = `${dateForFile}_${timeClass}_${colorShort}_${outcome}_${gameId}.md`;

  const lines = [
    '---',
    `date: ${dateOnly}`,
    `played_at: "${dateDisplay}"`,
    'platform: chess.com',
    `time_class: ${timeClass}`,
    `time_control: "${game.time_control || ''}"`,
    `rated: ${Boolean(game.rated)}`,
    `color: ${colorLabel}`,
    `outcome: ${outcome}`,
    `result_detail: ${resultDetail}`,
    `my_rating: ${mySide.rating ?? ''}`,
    `opponent: "${oppSide.username || ''}"`,
    `opponent_rating: ${oppSide.rating ?? ''}`,
    `my_accuracy: ${myAccuracy !== null ? myAccuracy : ''}`,
    `opponent_accuracy: ${oppAccuracy !== null ? oppAccuracy : ''}`,
    `url: "${game.url || ''}"`,
    `tags: [chess, pgn, raw, ${timeClass}]`,
    '---',
    '',
    `# ${dateOnly} ${timeClass.toUpperCase()} (${colorLabel} / ${outcome.toUpperCase()}) vs ${oppSide.username || 'unknown'}`,
    '',
    `- **日時**: ${dateDisplay} (JST)`,
    `- **手番 / 結果**: ${colorLabel} / **${outcome}** (${resultDetail})`,
    `- **レート**: ${mySide.rating ?? '-'} vs ${oppSide.rating ?? '-'}`,
    `- **持ち時間**: ${timeClass} (${game.time_control || '-'})`,
    `- **種別**: ${game.rated ? 'レート戦' : 'ノンレート戦'}`,
    myAccuracy !== null
      ? `- **精度 (Chess.com)**: 自分 ${myAccuracy}% / 相手 ${oppAccuracy ?? '-'}%`
      : '- **精度 (Chess.com)**: 未計測',
    `- **対局URL**: ${game.url || '-'}`,
    '',
    '## PGN',
    '',
    '```pgn',
    (game.pgn || '').trim(),
    '```',
    '',
  ];

  return { filename, content: lines.join('\n') };
}
