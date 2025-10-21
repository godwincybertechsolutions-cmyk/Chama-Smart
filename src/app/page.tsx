import { DashboardLayout } from '@/components/layout';

export default function HomePage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Welcome to Chama-Smart</h1>
        <p className="mt-2">Select an option from the sidebar to get started.</p>
      </div>
    </DashboardLayout>
  );
}
