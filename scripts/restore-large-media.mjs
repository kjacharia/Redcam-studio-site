import { createHash } from "node:crypto";
import { existsSync, mkdirSync, openSync, readFileSync, renameSync, closeSync, writeFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const videos = [
  [
    "A51.mp4",
    4,
    "ae460262c87c24292cc20cb4182146a9d89f4348b56d936af8191269f96315c9"
  ],
  [
    "A53.mp4",
    4,
    "d7dd4d9b6e04340bdc27cb9778346205be8db5dcb600c16719447ffe18d50731"
  ],
  [
    "W03-akash-sanjna.mp4",
    4,
    "edf02814841ae1d5b74e6c0f712f4037e8febe72d887da967cb9ab4450f65592"
  ],
  [
    "W05-sanjna-akash.mp4",
    4,
    "2aae5e87d67c8edbb78cfbeb52c5420769f6795d25b1c1cf8a1cfab1844275d3"
  ],
  [
    "W06-teaser.mp4",
    4,
    "22abfac799d61820e610ded6ab0d312a52fb82159709c99222cedae61e9aadf8"
  ]
];
mkdirSync("public/media", { recursive: true });
for (const [name, count, expected] of videos) {
  const target = join("public/media", name);
  const temp = target + ".tmp";
  const hash = createHash("sha256");
  const output = openSync(temp, "w");
  try {
    for (let i = 1; i <= count; i++) {
      const part = join("media-parts", name + ".part" + String(i).padStart(2, "0"));
      if (!existsSync(part)) throw new Error("Missing media part: " + part);
      const bytes = readFileSync(part);
      hash.update(bytes);
      writeFileSync(output, bytes);
    }
  } catch (error) { closeSync(output); unlinkSync(temp); throw error; }
  closeSync(output);
  const actual = hash.digest("hex");
  if (actual !== expected) { unlinkSync(temp); throw new Error(name + " checksum mismatch: " + actual); }
  renameSync(temp, target);
  process.stdout.write("Restored " + target + " (SHA-256 verified)\\n");
}
