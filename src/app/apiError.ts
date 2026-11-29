// Saca un texto legible de un error de la API.
// NestJS responde { message: "texto" } o { message: ["texto 1", "texto 2"] }.
// El filtro global de nuestra API lo envuelve un nivel más:
// { statusCode, path, message: { message: "texto" | [...], error, statusCode } }
type ErrorMessage = string | string[] | { message?: string | string[] };

function toText(message: ErrorMessage | undefined): string | null {
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.join(". ");
  if (message && typeof message === "object") return toText(message.message);
  return null;
}

export function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: { message?: ErrorMessage } }).data;
    const text = toText(data?.message);
    if (text) return text;
  }
  return "No se ha podido conectar con la API.";
}
