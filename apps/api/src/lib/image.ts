import sharp from "sharp";

/** Design doc §3: WebP copies at these widths when an image is uploaded. */
const WIDTHS = [480, 960, 1600] as const;

export interface ResizedImage {
  width: number;
  buffer: Buffer;
}

/**
 * Re-creates the image at each design width as WebP. sharp strips EXIF/GPS
 * metadata by default (not calling withMetadata()), which also removes
 * hidden location data (threat table, design doc §6).
 */
export async function resizeImage(input: Buffer): Promise<ResizedImage[]> {
  const original = sharp(input, { failOn: "error" });
  const metadata = await original.metadata();
  const originalWidth = metadata.width ?? 1600;

  const widths: number[] = WIDTHS.filter((w) => w <= originalWidth);
  if (widths.length === 0) widths.push(originalWidth);

  return Promise.all(
    widths.map(async (width) => ({
      width,
      buffer: await sharp(input).resize({ width }).webp({ quality: 80 }).toBuffer(),
    })),
  );
}
