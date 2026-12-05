import type { ProjectRepository } from "@/lib/projects/repository";
import type { BackupFile } from "./schema";

/**
 * Replaces every project in storage with the ones from a validated backup.
 * Call parseBackupJson first — this function does not re-parse the file.
 */
export async function restoreBackup(
  repository: ProjectRepository,
  backup: BackupFile,
): Promise<void> {
  await repository.replaceAll(backup.projects);
}
