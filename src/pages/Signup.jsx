import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/AuthContext';

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errore, setErrore] = useState('');
  const [info, setInfo] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErrore('');
    setInfo('');
    setLoading(true);
    const { data, error } = await signUp(email, password, { full_name: fullName });
    setLoading(false);
    if (error) {
      setErrore(error.message || 'Errore di registrazione');
      return;
    }
    if (data?.session) {
      navigate('/', { replace: true });
    } else {
      setInfo('Registrazione completata. Controlla la tua email per confermare l\'account.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card rounded-xl border border-border shadow-card p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gold flex items-center justify-center shadow-gold mb-3">
            <span className="font-playfair text-white text-xl">I</span>
          </div>
          <h1 className="font-playfair text-2xl text-foreground">Crea Account</h1>
          <p className="text-sm text-muted-foreground font-inter">Inizia a usare ImmoCRM</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nome Completo</Label>
            <Input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 font-inter"
              autoComplete="name"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 font-inter"
              autoComplete="email"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Password</Label>
            <Input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 font-inter"
              autoComplete="new-password"
            />
            <p className="text-xs text-muted-foreground mt-1 font-inter">Minimo 6 caratteri</p>
          </div>

          {errore ? <p className="text-sm text-destructive font-inter">{errore}</p> : null}
          {info ? <p className="text-sm text-foreground font-inter">{info}</p> : null}

          <Button type="submit" disabled={loading} className="w-full bg-gold hover:bg-gold/90 text-white">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Registrati
          </Button>
        </form>

        <p className="text-sm text-muted-foreground font-inter text-center mt-6">
          Hai già un account?{' '}
          <Link to="/login" className="text-gold hover:underline">Accedi</Link>
        </p>
      </div>
    </div>
  );
}
