import fs from "node:fs";

const settingsPath = process.env.FIGMA_SETTINGS;
const manifestPath = process.env.FIGMA_MANIFEST;
const codePath = process.env.FIGMA_CODE;
if (!settingsPath || !manifestPath || !codePath) {
  console.error("Missing FIGMA_SETTINGS, FIGMA_MANIFEST, or FIGMA_CODE");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const settings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
if (!Array.isArray(settings.localFileExtensions)) settings.localFileExtensions = [];

const same = (a, b) => String(a).split("/").join("\\").toLowerCase() === String(b).split("/").join("\\").toLowerCase();
if (settings.localFileExtensions.some((entry) => entry?.fileMetadata?.type === "manifest" && same(entry.manifestPath, manifestPath))) {
  console.log("already-registered");
  process.exit(0);
}

const maxId = settings.localFileExtensions.reduce(
  (max, entry) => (Number.isInteger(entry?.id) && entry.id > max ? entry.id : max),
  0
);
const manifestId = maxId + 1;
const codeId = maxId + 2;
settings.localFileExtensions.push(
  {
    id: manifestId,
    manifestPath,
    lastKnownName: manifest.name,
    lastKnownPluginId: manifest.id,
    fileMetadata: { type: "manifest", codeFileId: codeId },
    cachedContainsWidget: false
  },
  {
    id: codeId,
    manifestPath: codePath,
    fileMetadata: { type: "code", manifestFileId: manifestId }
  }
);

const backupPath = `${settingsPath}.habit-wireframe-backup`;
fs.copyFileSync(settingsPath, backupPath);
const next = JSON.stringify(settings);
JSON.parse(next);
fs.writeFileSync(settingsPath, next);
console.log("registered");
