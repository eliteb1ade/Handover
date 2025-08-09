import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { api } from '@/lib/serverComm';

type Role = 'client' | 'freelancer';

export function Signup() {
  const [role, setRole] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch (e) {
        // if already exists, sign them in
        await signInWithEmailAndPassword(auth, email, password);
      }
      await api.signupWithRole({ role });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Failed to sign up.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] flex items-center justify-center px-6 py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Select your role to get started.</CardDescription>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-5">
            <div className="grid gap-2 text-left">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-2 text-left">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="grid gap-2 text-left">
              <Label>Role</Label>
              <div className="flex gap-3">
                <Button type="button" variant={role === 'client' ? 'default' : 'outline'} onClick={() => setRole('client')}>
                  Client
                </Button>
                <Button type="button" variant={role === 'freelancer' ? 'default' : 'outline'} onClick={() => setRole('freelancer')}>
                  Freelancer
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">Create account</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}


