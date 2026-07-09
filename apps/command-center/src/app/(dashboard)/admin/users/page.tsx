"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import UserManagement from '@/components/dashboard/UserManagement';

export default function UsersPage() {
  const { user, hasRole } = useAuth();
  const router = useRouter();

  // Admins can review accounts, but only Super Admins can create, delete, or deactivate them.
  if (!hasRole('admin')) {
    router.push('/login');
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center gap-4 mb-4">
        <Users className="w-6 h-6 text-emerald-400" />
        <h2 className="text-2xl font-bold text-white">Admin User Management</h2>
      </header>
      <UserManagement isSuperAdmin={false} readOnly={true} />
    </div>
  );
}
