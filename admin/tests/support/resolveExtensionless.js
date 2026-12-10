// Vite resuelve imports sin extensión ("./sessionStore"); Node no. Este hook prueba
// con ".js" para poder importar servicios reales del panel en node --test.
export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (error?.code !== "ERR_MODULE_NOT_FOUND" || !specifier.startsWith("."))
      throw error;
    return nextResolve(specifier + ".js", context);
  }
}
