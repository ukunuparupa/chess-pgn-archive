import { fetchArchiveUrls, fetchMonthlyGames, shouldSaveGame } from './chesscom';
import { CONFIG, PROP_KEYS } from './config';
import { getOrCreateTargetFolder, saveMarkdownFile } from './drive';
import { buildGameMarkdown } from './markdown';

export function fetchNewChessGames(): void {
  const startMs = Date.now();
  const props = PropertiesService.getScriptProperties();
  const backfillDone = props.getProperty(PROP_KEYS.BACKFILL_DONE) === 'true';
  const lastEndTime = Number(props.getProperty(PROP_KEYS.LAST_END_TIME) || 0);

  const archives = fetchArchiveUrls(CONFIG.USERNAME);
  if (archives.length === 0) {
    Logger.log('アーカイブが取得できませんでした。');
    return;
  }

  // 初回完了前は全アーカイブを古い順に処理、完了後は直近 2 か月のみ処理
  const targetArchives = backfillDone ? archives.slice(-2) : archives;
  const targetFolder = getOrCreateTargetFolder();

  let maxEndTime = lastEndTime;
  let savedCount = 0;
  let timedOut = false;

  for (const archiveUrl of targetArchives) {
    if (Date.now() - startMs > CONFIG.MAX_EXECUTION_MS) {
      timedOut = true;
      break;
    }

    Utilities.sleep(CONFIG.API_SLEEP_MS);
    const monthlyGames = fetchMonthlyGames(archiveUrl);
    if (monthlyGames.length === 0) continue;

    // 同じ月内を古い順に並べる（途中中断しても確実に続きから再開するため）
    const sortedGames = monthlyGames
      .slice()
      .sort((a, b) => (a.end_time || 0) - (b.end_time || 0));

    for (const game of sortedGames) {
      if (Date.now() - startMs > CONFIG.MAX_EXECUTION_MS) {
        timedOut = true;
        break;
      }

      const endTime = Number(game.end_time || 0);
      if (endTime < lastEndTime) continue;

      if (!shouldSaveGame(game)) {
        if (endTime > maxEndTime) maxEndTime = endTime;
        continue;
      }

      const fileInfo = buildGameMarkdown(game);
      if (saveMarkdownFile(targetFolder, fileInfo.filename, fileInfo.content)) {
        savedCount++;
      }

      if (endTime > maxEndTime) maxEndTime = endTime;
    }

    if (timedOut) break;
  }

  if (maxEndTime > lastEndTime) {
    props.setProperty(PROP_KEYS.LAST_END_TIME, String(maxEndTime));
  }

  if (timedOut) {
    Logger.log(
      `途中保存しました（今回 ${savedCount} 局保存）。もう一度 fetchNewChessGames を実行すると続きから再開します。`,
    );
    return;
  }

  if (!backfillDone) {
    props.setProperty(PROP_KEYS.BACKFILL_DONE, 'true');
    Logger.log(
      `初回全件取得が完了しました（今回 ${savedCount} 局保存）。次回からは直近の差分のみ取得します。`,
    );
  } else {
    Logger.log(
      `完了: 新着 ${savedCount} 局を保存しました（lastEndTime=${maxEndTime}）`,
    );
  }
}

/**
 * 初回全件取得を最初からやり直したいときだけ手動実行
 */
export function resetSyncState(): void {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty(PROP_KEYS.LAST_END_TIME);
  props.deleteProperty(PROP_KEYS.BACKFILL_DONE);
  Logger.log('同期状態をリセットしました。次回実行時は過去全件を取得します。');
}
