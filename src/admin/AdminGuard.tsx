import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAdminAuth } from './useAdminAuth';
import AdminLogin from './AdminLogin';

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { status, signOut, user } = useAdminAuth();

  if (status === 'loading') {
    return (
      <div className="min-h-screen grid place-items-center bg-bone-50">
        <div className="flex flex-col items-center gap-4 text-ink-500">
          <span className="relative h-10 w-10">
            <span className="absolute inset-0 rounded-full border-2 border-ink-200" />
            <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-ink-900 animate-spin" />
          </span>
          <p className="text-sm">Verifying access…</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') return <AdminLogin />;

  if (status === 'authenticated_not_admin') {
    return (
      <div className="min-h-screen grid place-items-center bg-bone-50 p-6">
        <div className="card max-w-md w-full p-8 text-center">
          <p className="eyebrow mb-3">— Access restricted</p>
          <h2 className="display-md">Not authorized</h2>
          <p className="mt-3 text-sm text-ink-500">
            You are signed in{user?.email ? ` as ${user.email}` : ''}, but you are
            not authorized as an admin.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <button onClick={signOut} className="btn-secondary">Sign out</button>
            <Link to="/" className="btn-primary">Go to studio</Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
