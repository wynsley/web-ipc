export const PREVIEW_ERROR = "No se pudo abrir la vista previa del PDF.";

// Convierte la respuesta del archivo en Blob o en un error con status,
// para que authenticated() pueda renovar la sesión ante un 401.
export async function readPdfResponse(response) {
  if (!response.ok) {
    const error = new Error(PREVIEW_ERROR);
    error.status = response.status;
    throw error;
  }
  return response.blob();
}
