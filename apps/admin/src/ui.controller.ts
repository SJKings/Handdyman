import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ASSETS } from './ui/assets';

/**
 * Serves the admin screens. The files in /ui are embedded into src/ui/assets.ts at build time
 * (scripts/embed-ui.js) so the whole admin ships as one Vercel Function.
 */
@Controller()
export class UiController {
  private send(res: Response, name: keyof typeof ASSETS, type: string) {
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', name === 'index.html' ? 'no-store' : 'public, max-age=300');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'");
    res.send(ASSETS[name]);
  }

  @Get()
  index(@Res() res: Response) { this.send(res, 'index.html', 'text/html; charset=utf-8'); }

  @Get('admin.js')
  js(@Res() res: Response) { this.send(res, 'admin.js', 'text/javascript; charset=utf-8'); }

  @Get('admin.css')
  css(@Res() res: Response) { this.send(res, 'admin.css', 'text/css; charset=utf-8'); }

  @Get('icon.svg')
  icon(@Res() res: Response) { this.send(res, 'icon.svg', 'image/svg+xml'); }
}
