import { AppError } from "../../middleware/errors.js";

// Bloquea la imagen local dentro de la transacción activa y despeja su marca de huérfana.
export async function claimMediaImage(tx, url) {
  if (!url?.startsWith("/api/v1/media/")) return;
  const imageId = url.split("/").pop();
  await tx.$queryRaw`SELECT id FROM images WHERE id = ${imageId}::uuid FOR UPDATE`;
  const image = await tx.image.findUnique({
    where: { id: imageId },
    select: { id: true, deletedAt: true },
  });
  if (!image || image.deletedAt) {
    throw new AppError(422, "INVALID_IMAGE", "La imagen subida ya no está disponible.");
  }
  await tx.image.update({ where: { id: imageId }, data: { orphanedAt: null } });
}
