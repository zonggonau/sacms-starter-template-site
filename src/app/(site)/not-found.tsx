import { NotFoundView } from "@/components/site/not-found-view"

// notFound() inside the site (an unknown /<type> or entry) keeps the header
// and footer around the message.
export default function NotFound() {
  return <NotFoundView />
}
