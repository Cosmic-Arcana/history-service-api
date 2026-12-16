import type {
  HistoryCursor,
  SpreadHistoryEntry,
  SpreadHistoryLookup,
} from '../../domain/spread-history-entry.js';

export const SPREAD_HISTORY_REPOSITORY = Symbol('SPREAD_HISTORY_REPOSITORY');

export interface SpreadHistoryRepositoryPort {
  saveProjection(entry: SpreadHistoryEntry): Promise<void>;
  findByUser(
    userId: string,
    limit: number,
    after: HistoryCursor | null,
  ): Promise<SpreadHistoryEntry[]>;
  findOne(userId: string, spreadId: string): Promise<SpreadHistoryLookup>;
  markDeleted(userId: string, spreadId: string): Promise<boolean>;
}
