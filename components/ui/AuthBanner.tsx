'use client';

import { useEffect, useState } from 'react';
import { getBrowserSupabase } from '@/lib/supabase-browser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AuthBanner() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('Compte créé ! Connexion en cours...');
        window.location.reload();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.reload();
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Erreur d’authentification.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-600">
          {userEmail ? (
            <span>
              Connecté en tant que <strong className="text-zinc-900">{userEmail}</strong>
            </span>
          ) : (
            <span>
              Mode démo (<code className="rounded bg-zinc-100 px-1 py-0.5">demo-user</code>) — connecte-toi pour sauvegarder ton propre profil
            </span>
          )}
        </div>

        {userEmail ? (
          <Button type="button" size="sm" variant="outline" onClick={handleSignOut}>
            Se déconnecter
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? 'Fermer' : 'Se connecter / S’inscrire'}
          </Button>
        )}
      </div>

      {!userEmail && isOpen && (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="sm:max-w-xs"
          />
          <Input
            type="password"
            placeholder="Mot de passe (6+ caractères)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="sm:max-w-xs"
          />
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? 'Chargement...' : isSignUp ? 'Créer un compte' : 'Connexion'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setIsSignUp((prev) => !prev);
              setMessage(null);
            }}
          >
            {isSignUp ? 'Déjà inscrit ?' : 'Pas de compte ?'}
          </Button>
        </form>
      )}

      {message && <p className="mt-2 text-xs text-rose-600">{message}</p>}
    </div>
  );
}