import { traceable } from "langsmith/traceable";

export interface TracedRun<T> {
  result: T;
  traceId?: string;
}

export async function withRootTrace<T>(
  name: string,
  metadata: Record<string, string | number | boolean>,
  fn: () => Promise<T>,
): Promise<TracedRun<T>> {
  let traceId: string | undefined;

  const wrapped = traceable(async () => fn(), {
    name,
    run_type: "chain",
    metadata,
    on_start: (runTree) => {
      traceId = runTree?.id;
    },
  });

  const result = await wrapped();
  return traceId === undefined ? { result } : { result, traceId };
}
