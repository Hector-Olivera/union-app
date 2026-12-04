// Guarda a dónde quería ir alguien que abrió un enlace sin sesión iniciada
let pendingPath: string | null = null;

export const setPendingPath = (path: string | null) => { pendingPath = path; };

export const takePendingPath = (): string | null => {
  const path = pendingPath;
  pendingPath = null;
  return path;
};