import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  GoneException,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import type { SpreadHistoryItemV1, SpreadHistoryPageV1 } from '@cosmic-arcana/sdk';
import { decodeCursor, encodeCursor, InvalidCursorError } from '../application/history-cursor.js';
import { GetSpreadHistoryItemQuery } from '../application/queries/get-spread-history-item.query.js';
import { GetSpreadHistoryQuery } from '../application/queries/get-spread-history.query.js';
import { GetSpreadHistoryHandler } from '../application/queries/get-spread-history.handler.js';
import { GetSpreadHistoryItemHandler } from '../application/queries/get-spread-history-item.handler.js';
import { SoftDeleteSpreadCommand } from '../application/commands/soft-delete-spread.command.js';
import { SoftDeleteSpreadHandler } from '../application/commands/soft-delete-spread.handler.js';
import type {
  HistoryCursor,
  SpreadHistoryLookup,
  SpreadHistoryPage,
} from '../domain/spread-history-entry.js';
import { DEFAULT_PAGE_SIZE, GetSpreadHistoryDto } from './get-spread-history.dto.js';
import { CurrentUser, HistoryScope, RequireScopes, SpreadScope } from '@cosmic-arcana/sdk';

@Controller('spread-history')
export class SpreadHistoryController {
  constructor(
    private readonly getSpreadHistory: GetSpreadHistoryHandler,
    private readonly getSpreadHistoryItem: GetSpreadHistoryItemHandler,
    private readonly softDeleteSpread: SoftDeleteSpreadHandler,
  ) {}

  @RequireScopes([HistoryScope.READ, SpreadScope.READ])
  @Get()
  async list(
    @CurrentUser() userId: string,
    @Query() query: GetSpreadHistoryDto,
  ): Promise<SpreadHistoryPageV1> {
    let after: HistoryCursor | null = null;
    if (query.cursor) {
      try {
        after = decodeCursor(query.cursor);
      } catch (error) {
        if (error instanceof InvalidCursorError) {
          throw new BadRequestException(error.message);
        }
        throw error;
      }
    }

    const page: SpreadHistoryPage = await this.getSpreadHistory.execute(
      new GetSpreadHistoryQuery(userId, query.limit ?? DEFAULT_PAGE_SIZE, after),
    );

    return {
      items: page.entries.map((entry) => ({
        spreadId: entry.spreadId,
        question: entry.question,
        cards: entry.cards,
        prediction: entry.prediction,
        createdAt: entry.createdAt.toISOString(),
      })),
      nextCursor: page.nextCursor ? encodeCursor(page.nextCursor) : null,
    };
  }

  @RequireScopes([HistoryScope.READ, SpreadScope.READ])
  @Get(':spreadId')
  async one(
    @CurrentUser() userId: string,
    @Param('spreadId', new ParseUUIDPipe()) spreadId: string,
  ): Promise<SpreadHistoryItemV1> {
    const lookup: SpreadHistoryLookup = await this.getSpreadHistoryItem.execute(
      new GetSpreadHistoryItemQuery(userId, spreadId),
    );
    if (lookup.kind === 'removed') {
      throw new GoneException('spread was removed');
    }
    if (lookup.kind === 'unknown') {
      throw new NotFoundException('spread not found');
    }

    const { entry } = lookup;
    return {
      spreadId: entry.spreadId,
      question: entry.question,
      cards: entry.cards,
      prediction: entry.prediction,
      createdAt: entry.createdAt.toISOString(),
    };
  }

  @RequireScopes([HistoryScope.DELETE, SpreadScope.DELETE])
  @Delete(':spreadId')
  async remove(
    @CurrentUser() userId: string,
    @Param('spreadId', new ParseUUIDPipe()) spreadId: string,
  ): Promise<{ deleted: true }> {
    const deleted = await this.softDeleteSpread.execute(
      new SoftDeleteSpreadCommand(userId, spreadId),
    );
    if (!deleted) {
      throw new NotFoundException('spread not found');
    }
    return { deleted: true };
  }
}
