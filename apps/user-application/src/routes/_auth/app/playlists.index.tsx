import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Trash2, Clock, Image as ImageIcon, Smartphone } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  listPlaylistsFn,
  createPlaylistFn,
  updatePlaylistFn,
  deletePlaylistFn,
  getPlaylistImageCountFn,
} from '@/core/functions/playlists'

export const Route = createFileRoute('/_auth/app/playlists/')({
  component: RouteComponent,
})

type Playlist = {
  id: string
  name: string
  durationPerImage: number
  orientation?: 'portrait' | 'landscape'
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

function RouteComponent() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    durationPerImage: 10,
    orientation: 'portrait' as 'portrait' | 'landscape',
  })

  // Fetch playlists
  const { data: playlists, isLoading } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => listPlaylistsFn({ 
      data: { 
        myPlaylists: true,
        orderBy: 'updatedAt',
        orderDirection: 'desc',
      } 
    }),
  })

  // Create playlist mutation
  const createMutation = useMutation({
    mutationFn: createPlaylistFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
      setDialogOpen(false)
      setFormData({ name: '', durationPerImage: 10, orientation: 'portrait' })
    },
  })

  // Update playlist mutation
  const updateMutation = useMutation({
    mutationFn: updatePlaylistFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
      setDialogOpen(false)
      setEditingPlaylist(null)
      setFormData({ name: '', durationPerImage: 10, orientation: 'portrait' })
    },
  })

  // Delete playlist mutation
  const deleteMutation = useMutation({
    mutationFn: deletePlaylistFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingPlaylist) {
      updateMutation.mutate({
        data: {
          id: editingPlaylist.id,
          name: formData.name,
          durationPerImage: formData.durationPerImage,
        }
      })
    } else {
      createMutation.mutate({
        data: formData
      })
    }
  }

  const handleEdit = (playlist: Playlist) => {
    setEditingPlaylist(playlist)
    setFormData({
      name: playlist.name,
      durationPerImage: playlist.durationPerImage,
      orientation: (playlist.orientation ?? 'portrait'),
    })
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this playlist?')) {
      deleteMutation.mutate({ data: { id } })
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingPlaylist(null)
    setFormData({ name: '', durationPerImage: 10, orientation: 'portrait' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Playlists</h1>
          <p className="text-muted-foreground mt-2">
            Create and manage your image playlists
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingPlaylist(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Playlist
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPlaylist ? 'Edit Playlist' : 'Create New Playlist'}
              </DialogTitle>
              <DialogDescription>
                {editingPlaylist 
                  ? 'Update your playlist details' 
                  : 'Add a new playlist to organize your images'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Playlist Name
                </label>
                <Input
                  id="name"
                  placeholder="My Playlist"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={createMutation.isPending || updateMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="duration" className="text-sm font-medium">
                  Duration per Image (seconds)
                </label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  placeholder="10"
                  value={formData.durationPerImage}
                  onChange={(e) => setFormData({ ...formData, durationPerImage: parseInt(e.target.value) })}
                  required
                  disabled={createMutation.isPending || updateMutation.isPending}
                />
              </div>
              {!editingPlaylist && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Orientation</label>
                  <Select
                    value={formData.orientation}
                    onValueChange={(v) => setFormData({ ...formData, orientation: v as 'portrait' | 'landscape' })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...' 
                    : editingPlaylist ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading playlists...</div>
        </div>
      ) : playlists && playlists.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No playlists yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create your first playlist to get started organizing your images
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Playlist
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function PlaylistCard({ 
  playlist, 
  onEdit, 
  onDelete, 
  isDeleting 
}: { 
  playlist: Playlist
  onEdit: (playlist: Playlist) => void
  onDelete: (id: string) => void
  isDeleting: boolean
}) {
  const { data: imageCount } = useQuery({
    queryKey: ['playlist-image-count', playlist.id],
    queryFn: () => getPlaylistImageCountFn({ data: { playlistId: playlist.id } }),
  })

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{playlist.name}</CardTitle>
            <CardDescription className="mt-2">
              {new Date(playlist.updatedAt).toLocaleDateString()}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {imageCount ?? 0} images
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {playlist.durationPerImage}s
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Smartphone className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground capitalize">{(playlist.orientation ?? 'portrait')}</span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onEdit(playlist)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onDelete(playlist.id)}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
