/** DI token for the token service port. */
export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenSubject {
  id: string;
  email: string;
}

export interface RefreshPayload {
  sub: string;
}

/**
 * Outbound port for issuing and verifying tokens.
 * Access-token verification on protected routes is handled by the passport
 * strategy; this port covers issuance and refresh-token verification.
 */
export interface TokenService {
  issueTokens(subject: TokenSubject): Promise<TokenPair>;
  verifyRefreshToken(token: string): Promise<RefreshPayload | null>;
}
