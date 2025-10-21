'use client';

import { ReactNode } from 'react';
import { TopNav } from './top-nav';
import { SideNav } from './side-nav';
import { useSidebarStore } from '@/store';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isOpen } = useSidebarStore();

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <SideNav />
      
      <main
        className={cn(
          'min-h-[calc(100vh-4rem)] pt-16 transition-all duration-300',
          'md:pl-16',
          isOpen && 'md:pl-64'
        )}
      >
        <div className="container mx-auto p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>

      <Toaster />
    </div>
  );
}
