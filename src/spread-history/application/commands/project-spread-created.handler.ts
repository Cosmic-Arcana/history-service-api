import { Inject, Injectable } from '@nestjs/common';
import { SpreadUnavailableError } from '../../domain/spread-unavailable.error';
import {
  SPREAD_HISTORY_REPOSITORY,
  type SpreadHistoryRepositoryPort,
} from '../ports/spread-history-repository.port';
import { TAROT_SPREADS, type TarotSpreadsPort } from '../ports/tarot-spreads.port';
import {
  ProjectSpreadCreatedCommand,
  type ProjectionOutcome,
} from './project-spread-created.command';

@Injectable()
export class ProjectSpreadCreatedHandler {
  constructor(
    @Inject(SPREAD_HISTORY_REPOSITORY) private readonly history: SpreadHistoryRepositoryPort,
    @Inject(TAROT_SPREADS) private readonly tarot: TarotSpreadsPort,
  ) {}

  async execute({ event }: ProjectSpreadCreatedCommand): Promise<ProjectionOutcome> {
    const spread = await this.tarot.getSpread(event.spreadId);
    if (!spread) {
      throw new SpreadUnavailableError(event.spreadId);
    }

    await this.history.saveProjection({
        spreadId: event.spreadId,
        userId: event.userId,
        question: spread.question,
        cards: spread.cards,
        prediction: spread.prediction,
        createdAt: new Date(spread.createdAt),
      });
    return 'applied';
  }
}
