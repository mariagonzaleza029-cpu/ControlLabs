import { DomainError } from '../errors/domain.error';
import { AuthenticatedUser } from './authenticated-user';

// Recibe el req de Express (que ya trae req.user gracias a authenticate).
export const requireUser = (req: { user?: AuthenticatedUser }): AuthenticatedUser => {
  if (!req.user) {
    throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
  }
  return req.user;
};