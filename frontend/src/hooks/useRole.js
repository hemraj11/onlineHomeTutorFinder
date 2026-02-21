import { useAuth } from './useAuth';

export const useRole = () => {
  const { user, isAuthenticated } = useAuth();

  const role = user?.role || null;

  const isStudent = role === 'student';
  const isTutor = role === 'tutor';
  const isAdmin = role === 'admin';

  const hasRole = (requiredRole) => {
    if (!isAuthenticated) return false;
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(role);
    }
    return role === requiredRole;
  };

  const canAccess = (allowedRoles) => {
    if (!isAuthenticated) return false;
    return allowedRoles.includes(role);
  };

  return {
    role,
    isStudent,
    isTutor,
    isAdmin,
    hasRole,
    canAccess,
  };
};

export default useRole;
