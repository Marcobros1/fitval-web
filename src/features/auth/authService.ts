// Login real: POST /auth/login con el correo y la contraseña.
// La API comprueba la contraseña y devuelve solo { accessToken } (un JWT).
// Quién eres se pregunta después a GET /auth/me con ese token
export async function login(email: string, password: string): Promise<string> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (response.status === 401) {
    throw new Error("Correo o contraseña incorrectos.");
  }
  if (response.status === 429) {
    throw new Error("Demasiados intentos. Espera un minuto y vuelve a probar.");
  }
  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }

  const { accessToken }: { accessToken: string } = await response.json();
  return accessToken;
}
