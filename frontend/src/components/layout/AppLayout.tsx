import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Barre latérale (écrans larges) */}
      <aside className="hidden w-60 flex-col border-r bg-background p-4 md:flex">
        <div className="mb-6 text-xl font-bold">TaskFlow</div>
        <nav className="flex flex-1 flex-col gap-1">
          <NavLink
            to="/projects"
            className={({ isActive }) =>
              cn(
                'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
              )
            }
          >
            Projets
          </NavLink>
        </nav>
        <div className="border-t pt-4 text-sm">
          <p className="font-medium">{user?.firstName} {user?.lastName}</p>
          <p className="truncate text-muted-foreground">{user?.email}</p>
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onLogout}>
            Se déconnecter
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* En-tête (mobile) */}
        <header className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
          <span className="font-bold">TaskFlow</span>
          <Button variant="outline" size="sm" onClick={onLogout}>Déconnexion</Button>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
