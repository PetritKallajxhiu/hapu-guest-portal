import { computed, signal } from '@angular/core';
import { type ApiError, toApiError } from './api';

/**
 * One piece of server data with its loading and error state, for pages that
 * show a skeleton first, keep the last good value while refreshing (so a
 * dropped connection never blanks a screen), and offer a retry on errors.
 * Concurrent `load()` calls share one request.
 */
export class Remote<T> {
  private readonly current = signal<T | null>(null);
  private readonly failure = signal<ApiError | null>(null);
  private readonly busy = signal(false);
  private inFlight: Promise<void> | null = null;

  readonly value = this.current.asReadonly();
  readonly error = this.failure.asReadonly();
  readonly loading = this.busy.asReadonly();
  /** Nothing to show yet: render a skeleton. */
  readonly pending = computed(() => this.current() === null && this.failure() === null);
  /** The last refresh failed but older data is still on screen. */
  readonly stale = computed(() => this.current() !== null && this.failure() !== null);

  constructor(private readonly fetcher: () => Promise<T>) {}

  load(): Promise<void> {
    this.inFlight ??= this.run().finally(() => (this.inFlight = null));
    return this.inFlight;
  }

  /** A new request that starts after any running one, so its answer reflects changes made since. */
  async refresh(): Promise<void> {
    if (this.inFlight) await this.inFlight;
    return this.load();
  }

  /** Forgets the value and any error, e.g. personal data once the session has ended. */
  clear(): void {
    this.current.set(null);
    this.failure.set(null);
  }

  /** Replaces the value with a fresher one, e.g. from a mutation's response. */
  set(value: T): void {
    this.current.set(value);
    this.failure.set(null);
  }

  private async run(): Promise<void> {
    this.busy.set(true);
    try {
      this.current.set(await this.fetcher());
      this.failure.set(null);
    } catch (error) {
      this.failure.set(toApiError(error));
    } finally {
      this.busy.set(false);
    }
  }
}
