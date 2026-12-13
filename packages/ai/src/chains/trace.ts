// LangSmith root-run capture.
//
// How it works: langsmith's `traceable()` creates a parent run in AsyncLocalStorage
// context. @langchain/core's LangChainTracer reads that ambient run tree
// (getCurrentRunTree) and nests every LangChain run under it — so one traceable
// wrapper around the workflow yields ONE LangSmith trace containing the whole
// chain (and all map/reduce children for long transcripts).
//
// The run's ID (a UUID = the LangSmith trace URL slug) is captured via the
// on_start hook. When tracing is disabled (LANGSMITH_TRACING unset/false),
// no run tree exists and traceId stays undefined.

import { traceable } from "langsmith/traceable";

export interface TracedRun<T> {
  result: T;
  /** LangSmith root run ID, or undefined when tracing is disabled. */
  traceId?: string;
}

/**
 * Run `fn` under a LangSmith parent run named `name`.
 * Child LangChain runs automatically nest under this parent.
 */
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
