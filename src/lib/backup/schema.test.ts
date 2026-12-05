import { describe, expect, it } from "vitest";
import { sampleBackup, sampleProject } from "./fixtures";
import {
  BACKUP_ERRORS,
  parseBackupFile,
  parseBackupJson,
} from "./schema";

describe("parseBackupFile", () => {
  it("accepts a valid backup with projects", () => {
    const result = parseBackupFile(sampleBackup());
    expect(result).toEqual({
      success: true,
      data: sampleBackup(),
    });
  });

  it("accepts a backup with no projects", () => {
    const result = parseBackupFile(sampleBackup({ projects: [] }));
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.projects).toEqual([]);
  });

  it("strips unknown fields and still succeeds", () => {
    const result = parseBackupFile(sampleBackup({ extra: true }));
    expect(result.success).toBe(true);
    if (result.success) expect("extra" in result.data).toBe(false);
  });

  it("rejects a missing or unknown format", () => {
    expect(parseBackupFile(null)).toEqual({
      success: false,
      error: BACKUP_ERRORS.notABackup,
    });
    expect(parseBackupFile("just text")).toEqual({
      success: false,
      error: BACKUP_ERRORS.notABackup,
    });
    expect(parseBackupFile(sampleBackup({ format: "other" }))).toEqual({
      success: false,
      error: BACKUP_ERRORS.notABackup,
    });
  });

  it("rejects an unsupported version when the format matches", () => {
    expect(parseBackupFile(sampleBackup({ version: 2 }))).toEqual({
      success: false,
      error: BACKUP_ERRORS.unsupportedVersion,
    });
    expect(parseBackupFile(sampleBackup({ version: "1" }))).toEqual({
      success: false,
      error: BACKUP_ERRORS.unsupportedVersion,
    });
  });

  it("rejects a damaged project instead of dropping it", () => {
    const result = parseBackupFile(
      sampleBackup({ projects: [{ ...sampleProject, id: "" }] }),
    );
    expect(result).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidProjects,
    });
  });

  it("rejects a backup whose projects field is not a list", () => {
    expect(parseBackupFile(sampleBackup({ projects: { id: "p1" } }))).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidProjects,
    });
  });

  it("rejects a backup with no exportedAt timestamp", () => {
    const backup = sampleBackup();
    delete backup.exportedAt;
    expect(parseBackupFile(backup)).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidProjects,
    });
  });
});

describe("parseBackupJson", () => {
  it("parses a valid JSON backup", () => {
    const result = parseBackupJson(JSON.stringify(sampleBackup()));
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.projects[0]?.title).toBe("Contextpack");
  });

  it("rejects text that is not JSON", () => {
    expect(parseBackupJson("{not json")).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidJson,
    });
    expect(parseBackupJson("")).toEqual({
      success: false,
      error: BACKUP_ERRORS.invalidJson,
    });
  });
});
