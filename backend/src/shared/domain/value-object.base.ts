/**
 * A Value Object is defined by its attributes and has no identity.
 * Equality is structural. Props are frozen to keep VOs immutable.
 */
export abstract class ValueObject<Props extends Record<string, unknown>> {
  protected readonly props: Props;

  protected constructor(props: Props) {
    this.props = Object.freeze({ ...props });
  }

  public equals(other?: ValueObject<Props>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (other.props === undefined) {
      return false;
    }
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}
