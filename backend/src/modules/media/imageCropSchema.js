import { z } from "zod";

// Encuadre de una foto: punto de enfoque (x, y en %) y acercamiento. La web
// pública recorta alrededor de ese punto en cada forma y tamaño de pantalla.
export const imageCropSchema = z
  .object({
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    zoom: z.number().min(1).max(3),
  })
  .strict();
