export const jwtConfig = {
  secret: process.env.JWT_SECRET ?? 'p001-dev-only-change-me',
  expiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS ?? 60 * 60 * 8),
};
