/**
 * An Entity has a thread of identity that runs through time.
 * Two entities are equal when their identifiers are equal.
 */
export abstract class Entity<TId extends { equals(other: TId): boolean }> {
  protected readonly _id: TId;

  protected constructor(id: TId) {
    this._id = id;
  }

  get id(): TId {
    return this._id;
  }

  public equals(other?: Entity<TId>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    return this._id.equals(other._id);
  }
}
