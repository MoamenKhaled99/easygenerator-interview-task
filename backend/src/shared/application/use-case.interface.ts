/**
 * A use case is a single application-level operation.
 * One public method keeps intent explicit and the class easy to test.
 */
export interface UseCase<TRequest, TResponse> {
  execute(request: TRequest): Promise<TResponse> | TResponse;
}
