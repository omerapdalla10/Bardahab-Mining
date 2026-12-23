import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";

export interface StorageProvider {
  put(key: string, data: Buffer, contentType: string): Promise<string>;
  remove(key: string): Promise<void>;
}

/**
 * Dev default — saves to local disk, served from /uploads. TEC-06: in
 * production this is replaced by cloud file storage (e.g. DigitalOcean
 * Spaces/S3), since container disks are erased on each release.
 */
class LocalDiskProvider implements StorageProvider {
  private readonly dir = path.resolve(process.cwd(), "uploads");

  async put(key: string, data: Buffer): Promise<string> {
    await mkdir(path.dirname(path.join(this.dir, key)), { recursive: true });
    await writeFile(path.join(this.dir, key), data);
    return `${process.env.PUBLIC_UPLOADS_URL ?? "http://localhost:4000/uploads"}/${key}`;
  }

  async remove(key: string): Promise<void> {
    await unlink(path.join(this.dir, key)).catch(() => {});
  }
}

let provider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!provider) provider = new LocalDiskProvider();
  return provider;
}

export function newMediaKey(extension: string): string {
  return `${randomUUID()}.${extension}`;
}
