export interface Query<TInput, TOutput> {
  executeAsync(input: TInput, signal?: AbortSignal): Promise<TOutput>;
}
