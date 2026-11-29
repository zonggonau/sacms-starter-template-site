import type { Instrumentation } from "next"

// Runs once per server start, and on every error the server captures while
// rendering, in a route handler or in a Server Action. The default sends one
// structured line to the server log; point it at an error tracker if you use
// one. Never log request headers here: they carry the member session cookies.
export function register() {}

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const error = err as { message?: unknown; digest?: unknown }
  console.error(
    JSON.stringify({
      level: "error",
      source: "next",
      message: typeof error?.message === "string" ? error.message : String(err),
      digest: typeof error?.digest === "string" ? error.digest : undefined,
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
      renderSource: "renderSource" in context ? context.renderSource : undefined,
    }),
  )
}
