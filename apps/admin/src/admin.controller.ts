import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import {
  applyCatalog, AREAS, digits, SERVICES, SLOTS, STATUSES, validateBooking,
  type Offer, type Settings, type Status
} from '@handdyman/shared';
import { AdminGuard } from './auth/auth.guard';
import { StoreService } from './store.service';

const s = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

@Controller('api')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly db: StoreService) {}

  private get store() { return this.db.store; }

  /* ---------- bookings ---------- */

  @Get('bookings')
  bookings(@Query('status') status?: string, @Query('q') q?: string) {
    const st = STATUSES.includes(status as Status) ? (status as Status) : 'all';
    return this.store.listBookings({ status: st, q: s(q, 60) });
  }

  /** Phone-in booking taken by the admin */
  @Post('bookings')
  async create(@Body() body: Record<string, unknown>) {
    const [prices, hidden] = await Promise.all([this.store.getKv('prices'), this.store.getKv('hidden')]);
    const check = validateBooking({
      serviceId: s(body.serviceId, 40),
      jobs: Array.isArray(body.jobs) ? body.jobs.map((j) => s(j, 40)) : [],
      day: s(body.day, 10), slot: s(body.slot, 20), name: s(body.name, 80), phone: s(body.phone, 30),
      street: s(body.street, 160), area: s(body.area, 60), notes: s(body.notes, 500), pay: 'after'
    }, applyCatalog(prices, hidden));
    if (!check.ok || !check.value) throw new BadRequestException({ message: 'Please fill in the highlighted details.', errors: check.errors });
    return this.store.createBooking(check.value, 'Phone');
  }

  @Patch('bookings/:code')
  async update(@Param('code') code: string, @Body() body: Record<string, unknown>) {
    const patch: { status?: Status; proId?: string; day?: string; slot?: string; notes?: string } = {};
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status as Status)) throw new BadRequestException('Unknown status.');
      patch.status = body.status as Status;
    }
    if (body.proId !== undefined) {
      const id = s(body.proId, 60);
      if (id && !(await this.store.listPros()).some((p) => p.id === id)) throw new BadRequestException('Unknown pro.');
      patch.proId = id;
    }
    if (body.day !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s(body.day, 10))) throw new BadRequestException('Bad day.');
      patch.day = s(body.day, 10);
    }
    if (body.slot !== undefined) {
      if (!SLOTS.includes(s(body.slot, 20))) throw new BadRequestException('Bad arrival window.');
      patch.slot = s(body.slot, 20);
    }
    if (body.notes !== undefined) patch.notes = s(body.notes, 500);
    const b = await this.store.updateBooking(code, patch);
    if (!b) throw new NotFoundException('No such booking.');
    return b;
  }

  /* ---------- pros ---------- */

  @Get('pros')
  pros() { return this.store.listPros(); }

  @Post('pros')
  addPro(@Body() body: Record<string, unknown>) {
    const name = s(body.name, 60);
    if (!name) throw new BadRequestException('Add a name.');
    return this.store.addPro({ name, trade: s(body.trade, 60) || 'General', area: s(body.area, 60) || 'Lagos' });
  }

  @Patch('pros/:id')
  async updatePro(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    const patch: Record<string, unknown> = {};
    if (typeof body.available === 'boolean') patch.available = body.available;
    for (const k of ['name', 'trade', 'area']) if (typeof body[k] === 'string' && s(body[k], 60)) patch[k] = s(body[k], 60);
    const p = await this.store.updatePro(id, patch);
    if (!p) throw new NotFoundException('No such pro.');
    return p;
  }

  @Delete('pros/:id')
  removePro(@Param('id') id: string) { return this.store.removePro(id); }

  @Get('applications')
  applications() { return this.store.listApplications(); }

  /* ---------- services & prices ---------- */

  @Get('catalog')
  async catalog() {
    const [prices, hidden] = await Promise.all([this.store.getKv('prices'), this.store.getKv('hidden')]);
    return { services: applyCatalog(prices, hidden), slots: SLOTS };
  }

  @Put('catalog')
  async saveCatalog(@Body() body: { prices?: Record<string, unknown>; hidden?: Record<string, unknown> }) {
    const valid = new Set(SERVICES.flatMap((x) => x.jobs.map((j) => x.id + '.' + j.id)));
    const prices: Record<string, number> = {};
    for (const [k, v] of Object.entries(body?.prices || {})) {
      const n = Number(digits(v));
      if (valid.has(k) && n > 0 && n < 100_000_000) prices[k] = n;
    }
    const hidden: Record<string, boolean> = {};
    for (const x of SERVICES) if (body?.hidden?.[x.id] === true) hidden[x.id] = true;
    await Promise.all([this.store.setKv('prices', prices), this.store.setKv('hidden', hidden)]);
    return this.catalog();
  }

  /* ---------- offers ---------- */

  @Get('offers')
  offers() { return this.store.getKv('offers'); }

  @Put('offers')
  saveOffers(@Body() body: { offers?: unknown[] }) {
    const list: Offer[] = [];
    const seen = new Set<string>();
    for (const o of Array.isArray(body?.offers) ? body.offers.slice(0, 50) : []) {
      const r = (o || {}) as Record<string, unknown>;
      const code = s(r.code, 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length < 4 || seen.has(code)) continue;
      seen.add(code);
      list.push({ code, desc: s(r.desc, 120) || code, on: r.on !== false });
    }
    return this.store.setKv('offers', list);
  }

  /* ---------- settings ---------- */

  @Get('settings')
  async settings() {
    return { settings: await this.store.getKv('settings'), allAreas: AREAS };
  }

  @Put('settings')
  async saveSettings(@Body() body: Partial<Settings>) {
    const cur = await this.store.getKv('settings');
    const areas = Array.isArray(body?.areas) ? body.areas.map((a) => s(a, 40)).filter(Boolean).slice(0, 40) : cur.areas;
    const next: Settings = {
      acceptBookings: typeof body?.acceptBookings === 'boolean' ? body.acceptBookings : cur.acceptBookings,
      smsCode: typeof body?.smsCode === 'boolean' ? body.smsCode : cur.smsCode,
      autoAssign: typeof body?.autoAssign === 'boolean' ? body.autoAssign : cur.autoAssign,
      supportPhone: s(body?.supportPhone, 30) || cur.supportPhone,
      areas: areas.length ? areas : cur.areas
    };
    return { settings: await this.store.setKv('settings', next), allAreas: AREAS };
  }
}
