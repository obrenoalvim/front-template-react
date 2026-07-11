export type AccessTokenClaims = {
  sub: string;
  email: string;
  role: 'USER' | 'ADMIN';
  type: 'access';
  exp: number;
};

/** Decodes (does not verify) a JWT payload — the backend re-validates the signature on every request. */
export function decodeAccessToken(token: string): AccessTokenClaims | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const claims = JSON.parse(json) as AccessTokenClaims;
    return claims.exp * 1000 > Date.now() ? claims : null;
  } catch {
    return null;
  }
}
