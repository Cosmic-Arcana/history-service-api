import { Processor, WorkerHost } from '@nestjs/bullmq';
import { UnrecoverableError, type Job } from 'bullmq';
import {
  parseSpreadCreatedEnvelope,
  SPREAD_CREATED_EVENT,
  SPREAD_CREATED_QUEUE,
  type SpreadCreatedEnvelope,
} from '@cosmic-arcana/contracts';
import {
  ProjectSpreadCreatedCommand,
  type ProjectionOutcome,
} from '../application/commands/project-spread-created.command';
import { ProjectSpreadCreatedHandler } from '../application/commands/project-spread-created.handler';

@Processor(SPREAD_CREATED_QUEUE)
export class SpreadCreatedProcessor extends WorkerHost {
  constructor(private readonly projector: ProjectSpreadCreatedHandler) {
    super();
  }

  async process(job: Job<unknown>): Promise<ProjectionOutcome> {
    let envelope: SpreadCreatedEnvelope;
    try {
      if (job.name !== SPREAD_CREATED_EVENT) throw new Error('unexpected event type');
      envelope = parseSpreadCreatedEnvelope(job.data);
    } catch (error) {
      throw new UnrecoverableError((error as Error).message);
    }
    return this.projector.execute(new ProjectSpreadCreatedCommand(envelope.data));
  }
}
