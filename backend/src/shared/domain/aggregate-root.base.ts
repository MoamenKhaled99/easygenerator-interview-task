import { Entity } from './entity.base';

/**
 * Marker base for aggregate roots — the only objects repositories load/save.
 * Domain events would be collected here; omitted intentionally as this
 * bounded context has no cross-aggregate reactions yet (see README roadmap).
 */
export abstract class AggregateRoot<
  TId extends { equals(other: TId): boolean },
> extends Entity<TId> {}
