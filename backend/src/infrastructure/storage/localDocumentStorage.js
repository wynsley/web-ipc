import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const defaultDocumentDirectory = fileURLToPath(
  new URL("../../../.local/documents/", import.meta.url),
);

const STORAGE_KEY_PATTERN = /^[0-9a-f-]{36}\.pdf$/;

export function createLocalDocumentStorage(directory = defaultDocumentDirectory) {
  const root = resolve(directory);

  function filePath(key) {
    if (!STORAGE_KEY_PATTERN.test(key)) throw new Error("Invalid document storage key");
    return resolve(root, key);
  }

  return {
    async write(key, data) {
      await mkdir(root, { recursive: true });
      await writeFile(filePath(key), data, { flag: "wx", mode: 0o600 });
    },
    async read(key) {
      try {
        return await readFile(filePath(key));
      } catch (error) {
        if (error.code === "ENOENT") return null;
        throw error;
      }
    },
    async remove(key) {
      try {
        await unlink(filePath(key));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    },
  };
}
