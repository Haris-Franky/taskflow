// Code d'erreur MongoDB pour une violation d'index unique
export const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;