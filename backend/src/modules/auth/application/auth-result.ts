import { UserSnapshot } from '../../identity/application/user-snapshot';
import { TokenPair } from '../domain/token-service.port';

/** What a successful sign-up or sign-in returns to the client. */
export interface AuthResult {
  user: UserSnapshot;
  tokens: TokenPair;
}
