import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Image as ImageIcon, UploadCloud, Smartphone } from 'lucide-react'
import { getDirectUploadUrlFn, finalizeImageFn, listImagesFn } from '@/core/functions/images'

export const Route = createFileRoute('/_auth/app/images/')({
  component: RouteComponent,
})

function RouteComponent() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [fileName, setFileName] = useState('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const imagesQuery = useQuery({
    queryKey: ['images'],
    queryFn: () => listImagesFn(),
  })

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const { uploadURL, cfImageId } = await getDirectUploadUrlFn()
      const fd = new FormData()
      fd.append('file', file)
      const upRes = await fetch(uploadURL, { method: 'POST', body: fd })
      if (!upRes.ok) {
        const text = await upRes.text()
        throw new Error(`Upload failed: ${text}`)
      }
      await finalizeImageFn({ data: { cfImageId, name: fileName || file.name } })
    },
    onSuccess: () => {
      setDialogOpen(false)
      setFileName('')
      queryClient.invalidateQueries({ queryKey: ['images'] })
    }
  })

  const handlePick = () => fileInputRef.current?.click()
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    uploadMutation.mutate(f)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Images</h1>
          <p className="text-muted-foreground mt-2">Upload images and view orientation</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UploadCloud className="h-4 w-4 mr-2" />
              Upload Image
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Image</DialogTitle>
              <DialogDescription>Pick a file to upload to Cloudflare Images</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="img-name" className="text-sm font-medium">Name (optional)</label>
                <Input id="img-name" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="My image" />
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              <Button onClick={handlePick} disabled={uploadMutation.isPending}>
                {uploadMutation.isPending ? 'Uploading…' : 'Choose File'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {imagesQuery.isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading images…</div>
        </div>
      ) : imagesQuery.data && imagesQuery.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {imagesQuery.data.map((img: any) => (
            <Card key={img.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg truncate">{img.name}</CardTitle>
                <CardDescription>{new Date(img.createdAt).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 text-sm">
                  <Smartphone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground capitalize">{img.orientation}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No images yet</h3>
            <p className="text-muted-foreground text-center mb-4">Upload your first image to get started</p>
            <Button onClick={() => setDialogOpen(true)}>
              <UploadCloud className="h-4 w-4 mr-2" />
              Upload Image
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
