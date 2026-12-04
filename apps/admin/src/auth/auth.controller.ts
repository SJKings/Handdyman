import { Body, Controller, Get, HttpCode, Post, Req, Res, ServiceUnavailableException, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService, COOKIE, readCookie } from './auth.service';
import { StoreService } from '../store.service';

function secure(req: Request) {
  return req.headers['x-forwarded-proto'] === 'https' || req.secure;
}

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly db: StoreService) {}

  @Get('status')
  status(@Req() req: Request) {
    return {
      configured: this.auth.configured,
      signedIn: this.auth.verify(readCookie(req.headers.cookie, COOKIE)),
      weakPassword: this.auth.weak,
      store: this.db.store.kind
    };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: { password?: string }, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (!this.auth.configured) {
      throw new ServiceUnavailableException('No admin password yet. Create one in Vercel: Project → Settings → Environment Variables → add ADMIN_PASSWORD, then redeploy.');
    }
    if (req.headers['x-handdyman'] !== '1') throw new UnauthorizedException('Missing request header.');
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    if (this.auth.limited(ip)) throw new HttpException('Too many attempts. Try again in 15 minutes.', HttpStatus.TOO_MANY_REQUESTS);
    if (!this.auth.checkPassword(String(body?.password || ''))) {
      this.auth.failed(ip);
      await new Promise((r) => setTimeout(r, 400));
      throw new UnauthorizedException('Wrong password.');
    }
    this.auth.cleared(ip);
    const { token, maxAge } = this.auth.issue();
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: secure(req), path: '/', maxAge: maxAge * 1000 });
    return { ok: true };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'strict', secure: secure(req), path: '/' });
    return { ok: true };
  }
}
