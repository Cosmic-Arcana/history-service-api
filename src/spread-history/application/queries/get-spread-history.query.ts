import type { HistoryCursor } from '../../domain/spread-history-entry';

export class GetSpreadHistoryQuery {
  constructor(
    readonly userId: string,
    readonly limit: number,
    readonly after: HistoryCursor | null,
  ) {}
}
