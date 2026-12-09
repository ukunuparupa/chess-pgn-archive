export const CONFIG = {
  USERNAME: 'XXXXXX',
  USER_AGENT: 'ChessComObsidianArchiver/1.0 (user: XXXXXX)',
  // 取得対象の持ち時間（bullet を除外。Daily が不要なら 'daily' を消す）
  TARGET_TIME_CLASSES: ['rapid', 'blitz', 'daily'] as readonly string[],
  // false のためノンレート対人戦も取得（レート戦のみにしたい場合は true に変更）
  ONLY_RATED: false,
  // 通常チェスのみ（Chess960 などの変則ルールを除外）
  ONLY_STANDARD_CHESS: true,
  // 保存先パス（マイドライブ直下からのフォルダ名）
  ROOT_FOLDER_NAME: 'AI_Desktop',
  CHESS_FOLDER_NAME: '05_チェス棋譜評価',
  RAW_SUBFOLDER_NAME: 'raw_pgn',
  // GAS の 6 分制限対策（4 分 30 秒で安全に中断して次回続きから再開）
  MAX_EXECUTION_MS: 270 * 1000,
  TIMEZONE: 'Asia/Tokyo',
  API_SLEEP_MS: 300,
} as const;

export const PROP_KEYS = {
  LAST_END_TIME: 'CHESSCOM_LAST_END_TIME',
  BACKFILL_DONE: 'CHESSCOM_INITIAL_BACKFILL_DONE',
} as const;
