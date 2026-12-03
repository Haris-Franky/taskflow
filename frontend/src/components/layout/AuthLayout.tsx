import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function AuthLayout() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/projects" replace />;

  return (
    <div className="grid min-h-screen place-items-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <h1 className="mb-6 text-center text-3xl font-bold tracking-tight">TaskFlow</h1>
        <Outlet />
      </div>
    </div>
  );
}