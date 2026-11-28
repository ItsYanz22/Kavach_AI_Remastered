import { describe, it, expect, vi } from "vitest";
import { processImageFile } from "../imageUtils";

describe("Client-Side Image Preprocessing (Task 2.5)", () => {
  it("downscales large dimensions to within maxDimension bounds", async () => {
    const mockFile = new File(["dummy content"], "test-screenshot.png", { type: "image/png" });

    const originalImage = window.Image;
    // @ts-expect-error Mocking Image
    window.Image = class {
      width = 2000;
      height = 1000;
      onload: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload && this.onload(), 0);
      }
    };

    // Mock HTMLCanvasElement getContext & toDataURL in jsdom
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;

    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      drawImage: vi.fn(),
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    HTMLCanvasElement.prototype.toDataURL = vi.fn().mockReturnValue("data:image/jpeg;base64,mockedbase64data");

    const result = await processImageFile(mockFile, { maxDimension: 1024, preferredMimeType: "image/jpeg" });

    expect(result.originalWidth).toBe(2000);
    expect(result.originalHeight).toBe(1000);
    expect(result.width).toBe(1024);
    expect(result.height).toBe(512);
    expect(result.mimeType).toBe("image/jpeg");
    expect(result.dataUrl).toContain("data:image/jpeg");

    // Restore
    window.Image = originalImage;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
  });
});
