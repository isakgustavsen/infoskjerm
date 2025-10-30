import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/app/screens/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_auth/app/screens/"!</div>
}
