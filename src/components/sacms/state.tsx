import { AlertTriangle, Inbox } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

// The one place that says "nothing here yet" versus "something went wrong".
// Pages pass the ContentResult status straight through.
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
    </Empty>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <AlertTriangle />
      <AlertTitle>Konten tidak bisa dimuat</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
