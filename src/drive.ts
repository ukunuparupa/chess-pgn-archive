import { CONFIG } from './config';

function getOrCreateSubfolder(
  parent: GoogleAppsScript.Drive.Folder,
  name: string,
): GoogleAppsScript.Drive.Folder {
  const iter = parent.getFoldersByName(name);
  return iter.hasNext() ? iter.next() : parent.createFolder(name);
}

export function getOrCreateTargetFolder(): GoogleAppsScript.Drive.Folder {
  const rootIter = DriveApp.getFoldersByName(CONFIG.ROOT_FOLDER_NAME);
  if (!rootIter.hasNext()) {
    throw new Error(`フォルダが見つかりません: ${CONFIG.ROOT_FOLDER_NAME}`);
  }
  const rootFolder = rootIter.next();
  const chessFolder = getOrCreateSubfolder(rootFolder, CONFIG.CHESS_FOLDER_NAME);
  return getOrCreateSubfolder(chessFolder, CONFIG.RAW_SUBFOLDER_NAME);
}

export function fileExists(
  folder: GoogleAppsScript.Drive.Folder,
  filename: string,
): boolean {
  return folder.getFilesByName(filename).hasNext();
}

export function saveMarkdownFile(
  folder: GoogleAppsScript.Drive.Folder,
  filename: string,
  content: string,
): boolean {
  if (fileExists(folder, filename)) {
    return false;
  }
  folder.createFile(filename, content, MimeType.PLAIN_TEXT);
  return true;
}
