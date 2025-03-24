import DashboardLayout from '@/components/DashboardLayout';
import { HomeIcon, NewspaperIcon, ArrowUpTrayIcon, SquaresPlusIcon, BookmarkIcon, UsersIcon } from '@heroicons/react/24/outline';

export default function Layout({ children }: { children: React.ReactNode }) {
  // Navigation defined here but not used - DashboardLayout has its own navigation
  return <DashboardLayout>{children}</DashboardLayout>;
} 