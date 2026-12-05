import { z } from "zod";
import { projectSchema } from "@/lib/projects/schema";

export const BACKUP_FORMAT = "contextpack-backup";
export const BACKUP_VERSION = 1;

export const backupFileSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string().min(1),
  projects: z.array(projectSchema),
});

export type BackupFile = z.infer<typeof backupFileSchema>;

export type ParseBackupResult =
  | { success: true; data: BackupFile }
  | { success: false; error: string };

export const BACKUP_ERRORS = {
  invalidJson: "This file is not valid JSON.",
  notABackup: "This file is not a Contextpack backup.",
  unsupportedVersion:
    "This backup is from a newer version of Contextpack and cannot be opened.",
  invalidProjects: "This backup is damaged and cannot be restored.",
} as const;

/**
 * Validates a parsed value as a Contextpack backup. Rejects the file rather
 * than dropping bad projects, so a restore cannot silently lose data.
 */
export function parseBackupFile(input: unknown): ParseBackupResult {
  const result = backupFileSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };

  if (!input || typeof input !== "object") {
    return { success: false, error: BACKUP_ERRORS.notABackup };
  }

  const record = input as Record<string, unknown>;
  if (record.format !== BACKUP_FORMAT) {
    return { success: false, error: BACKUP_ERRORS.notABackup };
  }
  if (record.version !== BACKUP_VERSION) {
    return { success: false, error: BACKUP_ERRORS.unsupportedVersion };
  }
  return { success: false, error: BACKUP_ERRORS.invalidProjects };
}

/** Parses a JSON string and then validates it as a backup. */
export function parseBackupJson(text: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { success: false, error: BACKUP_ERRORS.invalidJson };
  }
  return parseBackupFile(parsed);
}
