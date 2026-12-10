import { Inject, Injectable } from '@nestjs/common';
import {
  SPREAD_HISTORY_REPOSITORY,
  type SpreadHistoryRepositoryPort,
} from '../ports/spread-history-repository.port';
import { SoftDeleteSpreadCommand } from './soft-delete-spread.command';

@Injectable()
export class SoftDeleteSpreadHandler {
  constructor(
    @Inject(SPREAD_HISTORY_REPOSITORY) private readonly history: SpreadHistoryRepositoryPort,
  ) {}

  execute(command: SoftDeleteSpreadCommand): Promise<boolean> {
    return this.history.markDeleted(command.userId, command.spreadId);
  }
}
