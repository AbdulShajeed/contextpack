import { describe, expect, it } from "vitest";
import { backupFilename, buildBackup, serializeBackup } from "./export";
import { BACKUP_FORMAT, BACKUP_VERSION, parseBackupJson } from "./schema";
import { sampleProject } from "./fixtures";

describe("buildBackup", () => {
  it("sets the format, version, timestamp and projects", () => {
    const exportedAt = new Date("2026-12-05T05:19:00.000Z");
    expect(buildBackup([sampleProject], exportedAt)).toEqual({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: "2026-12-05T05:19:00.000Z",
      projects: [sampleProject],
    });
  });
});

describe("serializeBackup", () => {
  it("writes pretty JSON that parseBackupJson accepts", () => {
    const backup = buildBackup(
      [sampleProject],
      new Date("2026-12-05T05:19:00.000Z"),
    );
    const json = serializeBackup(backup);

    expect(json.endsWith("\n")).toBe(true);
    expect(parseBackupJson(json)).toEqual({ success: true, data: backup });
  });
});

describe("backupFilename", () => {
  it("uses the UTC date in the file name", () => {
    expect(backupFilename(new Date("2026-12-05T05:19:00.000Z"))).toBe(
      "contextpack-backup-2026-12-05.json",
    );
  });
});
