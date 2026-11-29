import { NotFoundView } from "@/components/site/not-found-view"

// Global 404, for URLs outside every route group. It renders inside the root
// layout only, so it stands on its own without the site header.
export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-16">
      <NotFoundView />
    </main>
  )
}
