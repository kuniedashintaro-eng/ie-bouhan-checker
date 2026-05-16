import type { ImageAnalysis, PhotoKey } from "@/lib/types";

const MAX_SAMPLE_SIZE = 420;

export async function analyzeImageBrightness(
  file: File,
  key: PhotoKey,
  label: string
): Promise<ImageAnalysis> {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, MAX_SAMPLE_SIZE / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return { key, label, brightness: null, isDark: false };
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let total = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    total += 0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2];
  }

  const brightness = Math.round(total / (pixels.length / 4));

  return {
    key,
    label,
    brightness,
    isDark: brightness < 88
  };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("画像を読み込めませんでした"));
    };

    image.src = url;
  });
}
