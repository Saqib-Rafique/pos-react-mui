export type ImageProcessResult =
  | { ok: true; dataUrl: string; width: number; height: number }
  | { ok: false; error: string };

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Invalid image."));
    img.src = src;
  });
}

export async function processProductImage(
  file: File,
  maxW = 200,
  maxH = 200
): Promise<ImageProcessResult> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { ok: false, error: "Unsupported image type. Use PNG, JPEG, WEBP, or GIF." };
  }

  const MAX_FILE_BYTES = 6 * 1024 * 1024;
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: "Image file is too large. Choose an image under 6MB." };
  }

  try {
    const original = await fileToDataURL(file);
    const img = await loadImage(original);

    const ow = img.naturalWidth || img.width;
    const oh = img.naturalHeight || img.height;

    if (!ow || !oh) return { ok: false, error: "Could not read image dimensions." };

    const scale = Math.min(1, maxW / ow, maxH / oh);
    const tw = Math.max(1, Math.round(ow * scale));
    const th = Math.max(1, Math.round(oh * scale));

    const canvas = document.createElement("canvas");
    canvas.width = tw;
    canvas.height = th;

    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Image processing is not supported in this browser." };

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, tw, th);

    const dataUrl = canvas.toDataURL("image/png");
    return { ok: true, dataUrl, width: tw, height: th };
  } catch {
    return { ok: false, error: "Failed to process image. Try a different file." };
  }
}
