/** Resolves to false when the spread is not in this user's history, so the caller can answer 404. */
export class SoftDeleteSpreadCommand {
  constructor(
    readonly userId: string,
    readonly spreadId: string,
  ) {}
}
