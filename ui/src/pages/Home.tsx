import { api } from '@/lib/serverComm';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function Home() {
  const [projects, setProjects] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Record<string, { title: string; body: string }>>({});

  useEffect(() => {
    (async () => {
      try {
        const list = await api.fetchProjects();
        setProjects(list?.data ?? []);
      } catch (e) {
        setError('Failed to load projects');
      }
    })();
  }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const created = await api.createProject({ name, description });
      setProjects((p) => [created.data, ...p]);
      setName('');
      setDescription('');
    } catch (e: any) {
      setError(e?.message || 'Failed to create project');
    }
  };

  const onUpload = async (projectId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(projectId);
    try {
      await api.uploadFile(projectId, fileList[0]);
    } catch (e: any) {
      setError(e?.message || 'Failed to upload file');
    } finally {
      setUploading(null);
    }
  };

  const onAddComment = async (projectId: string) => {
    const body = commentText[projectId];
    if (!body) return;
    try {
      await api.addComment(projectId, body);
      setCommentText((s) => ({ ...s, [projectId]: '' }));
    } catch (e: any) {
      setError(e?.message || 'Failed to add comment');
    }
  };

  const onAddNote = async (projectId: string) => {
    const data = note[projectId];
    if (!data?.title || !data?.body) return;
    try {
      await api.addHandoverNote(projectId, data);
      setNote((s) => ({ ...s, [projectId]: { title: '', body: '' } }));
    } catch (e: any) {
      setError(e?.message || 'Failed to add note');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Create a Project</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreate} className="grid gap-3">
              <Input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="justify-self-start">Create</Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Your Projects</h2>
          <ul className="grid gap-4">
            {projects.map((p) => (
              <li key={p.id} className="p-4 border rounded-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    {p.description && <p className="text-sm text-gray-600">{p.description}</p>}
                  </div>
                </div>

                <div className="mt-4 grid gap-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      onChange={(e) => onUpload(p.id, e.target.files)}
                      disabled={uploading === p.id}
                    />
                    {uploading === p.id && <span className="text-sm text-gray-500">Uploading…</span>}
                  </div>

                  <div className="grid gap-2">
                    <Input
                      placeholder="Add a comment"
                      value={commentText[p.id] || ''}
                      onChange={(e) => setCommentText((s) => ({ ...s, [p.id]: e.target.value }))}
                    />
                    <Button size="sm" onClick={() => onAddComment(p.id)}>Post Comment</Button>
                  </div>

                  <div className="grid gap-2">
                    <Input
                      placeholder="Handover note title"
                      value={note[p.id]?.title || ''}
                      onChange={(e) => setNote((s) => ({ ...s, [p.id]: { ...(s[p.id] || { title: '', body: '' }), title: e.target.value } }))}
                    />
                    <Input
                      placeholder="Handover note body"
                      value={note[p.id]?.body || ''}
                      onChange={(e) => setNote((s) => ({ ...s, [p.id]: { ...(s[p.id] || { title: '', body: '' }), body: e.target.value } }))}
                    />
                    <Button size="sm" onClick={() => onAddNote(p.id)}>Add Note</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
} 