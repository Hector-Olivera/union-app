// Minúsculas y sin tildes: "Cafetería" y "cafeteria" son lo mismo
export const normalizeText = (text: string): string =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const words = (text: string): string[] =>
  normalizeText(text).split(/[^a-z0-9]+/).filter(Boolean);

const MAX_WORD = 20;

// Palabras del nombre y los comienzos de cada una (mínimo 2 letras).
// Se guardan en la tienda para poder buscar sin descargar todas.
export const buildSearchTokens = (name: string): string[] => {
  const tokens = new Set<string>();
  for (const word of words(name)) {
    const w = word.slice(0, MAX_WORD);
    for (let i = 2; i <= w.length; i++) tokens.add(w.slice(0, i));
  }
  return Array.from(tokens);
};

// De lo que escribe la persona: la palabra más larga se le manda a Firestore
// y todas se usan después para afinar el resultado
export const parseQuery = (text: string) => {
  const ws = words(text);
  const longest = ws.reduce((a, b) => (b.length > a.length ? b : a), '');
  return { words: ws, serverWord: longest.slice(0, MAX_WORD) };
};

export const matchesAllWords = (name: string, queryWords: string[]): boolean => {
  const nameWords = words(name);
  return queryWords.every(qw => nameWords.some(nw => nw.startsWith(qw)));
};