import { LoginCard } from '@/components/auth/login-card'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

function RouteComponent() {
  const session = authClient.useSession();
  if (session.data) {
    return <Navigate to="/app" />
  }
  return <LoginCard />
}
