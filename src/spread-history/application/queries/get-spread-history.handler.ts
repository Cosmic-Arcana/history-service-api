import { Inject, Injectable } from '@nestjs/common';
import type { SpreadHistoryPage } from '../../domain/spread-history-entry.js';
import {
  SPREAD_HISTORY_REPOSITORY,
  type SpreadHistoryRepositoryPort,
} from '../ports/spread-history-repository.port.js';
import { GetSpreadHistoryQuery } from './get-spread-history.query.js';

@Injectable()
export class GetSpreadHistoryHandler {
  constructor(
    @Inject(SPREAD_HISTORY_REPOSITORY) private readonly history: SpreadHistoryRepositoryPort,
  ) {}

  async execute(query: GetSpreadHistoryQuery): Promise<SpreadHistoryPage> {
    const found = await this.history.findByUser(query.userId, query.limit + 1, query.after);
    const entries = found.slice(0, query.limit);
    const last = entries.at(-1);

    return {
      entries,
      nextCursor:
        found.length > query.limit && last
          ? { createdAt: last.createdAt.toISOString(), spreadId: last.spreadId }
          : null,
    };
  }
}
