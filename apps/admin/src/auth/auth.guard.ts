import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, COOKIE, readCookie } from './auth.service';

/** Protects every admin API route: needs a valid session cookie, and a custom header on changes (CSRF guard). */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest<Request>();
    if (!this.auth.verify(readCookie(req.headers.cookie, COOKIE))) throw new UnauthorizedException('Please sign in.');
    if (req.method !== 'GET' && req.headers['x-handdyman'] !== '1') throw new ForbiddenException('Missing request header.');
    return true;
  }
}
