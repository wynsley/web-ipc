export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const INVALID_IMAGE_MESSAGE =
  "Elige una imagen JPG, PNG o WebP de hasta 5 MB.";

export function validateLocalImageFile(file) {
  if (!file) return INVALID_IMAGE_MESSAGE;
  if (
    !ALLOWED_IMAGE_TYPES.includes(file.type) ||
    !file.size ||
    file.size > MAX_IMAGE_BYTES
  ) {
    return INVALID_IMAGE_MESSAGE;
  }
  return "";
}

export function pickFileFromTransfer(transfer) {
  if (!transfer) return null;
  if (transfer.files?.length) {
    return transfer.files[0];
  }
  if (transfer.items?.length) {
    for (const item of transfer.items) {
      if (item.kind === "file" && item.type?.startsWith("image/")) {
        return item.getAsFile?.() ?? null;
      }
    }
  }
  return null;
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
