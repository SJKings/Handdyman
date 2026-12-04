import { Injectable } from '@nestjs/common';
import { neon } from '@neondatabase/serverless';
import { createStore, type Store } from '@handdyman/shared/store';

/** Same data store as the website: Postgres when Vercel Storage (Neon) is connected, else the in-memory demo store. */
@Injectable()
export class StoreService {
  readonly store: Store = createStore({ neon, env: process.env });
}
