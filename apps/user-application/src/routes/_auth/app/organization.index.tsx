import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

// @ts-expect-error Route keys update after route tree generation
export const Route = createFileRoute('/_auth/app/organization/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [logo, setLogo] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    setErrorMsg(null)
    try {
      const metadata = { someKey: 'someValue' }
      const { error } = await authClient.organization.create({
        name,
        slug,
        logo: logo || undefined,
        metadata,
        keepCurrentActiveOrganization: false,
      })
      if (error) {
        setErrorMsg(error.message || 'Failed to create organization')
      } else {
        setMessage('Organization created and set active')
        setName('')
        setSlug('')
        setLogo('')
      }
    } catch (err) {
      setErrorMsg('Failed to create organization')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Organization</h1>
        <p className="text-muted-foreground mt-2">Create a new organization and set it active</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Organization</CardTitle>
          <CardDescription>Provide details below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="org-name" className="text-sm font-medium">Name</label>
              <Input id="org-name" value={name} onChange={(e) => setName(e.target.value)} required disabled={loading} />
            </div>
            <div className="space-y-2">
              <label htmlFor="org-slug" className="text-sm font-medium">Slug</label>
              <Input id="org-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required disabled={loading} />
            </div>
            <div className="space-y-2">
              <label htmlFor="org-logo" className="text-sm font-medium">Logo URL (optional)</label>
              <Input id="org-logo" value={logo} onChange={(e) => setLogo(e.target.value)} disabled={loading} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create & Set Active'}
              </Button>
            </div>
          </form>

          {message ? (
            <p className="text-sm text-green-600 mt-4">{message}</p>
          ) : null}
          {errorMsg ? (
            <p className="text-sm text-destructive mt-4">{errorMsg}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
