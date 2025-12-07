// customFetch.ts
export const customFetch = async (
  url: string,
  options: RequestInit,
  logout?: () => void
) => {
  console.log("customFetch - Iniciando petición");
  console.log("customFetch - URL:", url);
  console.log("customFetch - Options:", {
    method: options.method,
    headers: options.headers,
    body: options.body,
  });
  
  try {
    console.log("customFetch - Enviando fetch...");
    const response = await fetch(url, options);
    
    console.log("customFetch - Response recibida");
    console.log("customFetch - Status:", response.status);
    console.log("customFetch - StatusText:", response.statusText);
    console.log("customFetch - OK:", response.ok);

    if ((response.status === 401 || response.status === 501) && logout) {
      console.log("customFetch - Token inválido, cerrando sesión...");
      logout();
    }

    return response;
  } catch (error) {
    console.error("customFetch - ERROR EN FETCH:", error);
    console.error("customFetch - Error type:", typeof error);
    console.error("customFetch - Error details:", error);
    throw error;
  }
};
