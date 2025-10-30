import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/app/images/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_auth/app/images/"!</div>
}
