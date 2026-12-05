import type { Project } from "@/lib/projects/types";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type BackupFile,
} from "./schema";

/** Builds a versioned backup document from the current projects. */
export function buildBackup(
  projects: Project[],
  exportedAt: Date = new Date(),
): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    projects,
  };
}

export function serializeBackup(backup: BackupFile): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

/** A dated file name like "contextpack-backup-2026-12-05.json". */
export function backupFilename(exportedAt: Date = new Date()): string {
  return `contextpack-backup-${exportedAt.toISOString().slice(0, 10)}.json`;
}

/** Triggers a JSON file download of every project. Browser only. */
export function downloadBackup(projects: Project[], now: Date = new Date()): void {
  const json = serializeBackup(buildBackup(projects, now));
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = backupFilename(now);
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
