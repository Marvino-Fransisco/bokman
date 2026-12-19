export interface UnitOfWork {
  runAsync<T>(work: () => Promise<T>, signal?: AbortSignal): Promise<T>;
}
