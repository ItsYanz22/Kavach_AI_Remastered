/**
 * Kavach AI Remastered - Client-Side Image Preprocessing Utility
 * Task 2.5: Image handler with client-side canvas conversion to PNG/JPEG and downscaling.
 *
 * Prepares user-uploaded screenshots (SMS, WhatsApp, emails) for forensic analysis
 * while keeping original high-resolution binaries off the network.
 */

export interface ProcessedImageResult {
  dataUrl: string;
  mimeType: "image/jpeg" | "image/png";
  originalWidth: number;
  originalHeight: number;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface ImageProcessingOptions {
  maxDimension?: number;
  quality?: number;
  preferredMimeType?: "image/jpeg" | "image/png";
}

/**
 * Downscales an image client-side using an offscreen canvas and converts it to PNG or JPEG.
 */
export async function processImageFile(
  file: File,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImageResult> {
  const maxDimension = options.maxDimension || 1024;
  const quality = options.quality !== undefined ? options.quality : 0.85;
  const preferredMime = options.preferredMimeType || "image/jpeg";

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error("Failed to read image file."));
    };

    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) {
        reject(new Error("Empty image payload."));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error("Failed to decode image data into HTMLImageElement."));
      };

      img.onload = () => {
        const originalWidth = img.width;
        const originalHeight = img.height;

        let width = originalWidth;
        let height = originalHeight;

        // Scale down maintaining aspect ratio
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not initialize 2D canvas context."));
          return;
        }

        // Draw image onto canvas
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL(preferredMime, quality);
        const approxSizeBytes = Math.round((dataUrl.length * 3) / 4);

        resolve({
          dataUrl,
          mimeType: preferredMime,
          originalWidth,
          originalHeight,
          width,
          height,
          sizeBytes: approxSizeBytes,
        });
      };

      img.src = src;
    };

    reader.readAsDataURL(file);
  });
}
