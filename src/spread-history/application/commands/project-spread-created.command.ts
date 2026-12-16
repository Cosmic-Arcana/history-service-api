import type { SpreadCreatedV1 } from '@cosmic-arcana/contracts';

export type ProjectionOutcome = 'applied';

/**
 * Internal to the read side: "apply this event to the read model". history-service-api never
 * produces domain events. It is a command rather than an event so the broker can await the
 * result and retry a failed projection.
 */
export class ProjectSpreadCreatedCommand {
  constructor(readonly event: SpreadCreatedV1) {}
}
