// Fix: Use `import type` for Express `Request` to ensure correct type resolution.
import type { Request } from 'express';
import type { JwtPayload } from '../src/models/gemini.model';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}
