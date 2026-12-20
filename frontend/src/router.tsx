import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import AuthLayout from '@/components/layout/AuthLayout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import LoginPage from '@/pages/LoginPage';
import ProjectsPage from '@/pages/ProjectsPage';
import RegisterPage from '@/pages/RegisterPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import ProjectLayout from '@/components/projects/ProjectLayout';
import ProjectBoardPage from '@/pages/ProjectBoardPage';
import ProjectMembersPage from '@/pages/ProjectMembersPage';
import TicketPage from '@/pages/TicketPage';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <Navigate to="/projects" replace /> },
{ path: '/projects', element: <ProjectsPage /> },
{ path: '/tickets/:ticketId', element: <TicketPage /> },
{
  path: '/projects/:projectId',
  element: <ProjectLayout />,
  children: [
    { index: true, element: <ProjectBoardPage /> },
    { path: 'members', element: <ProjectMembersPage /> },
  ],
},
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);