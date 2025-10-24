import { requireAdmin, getAdminDisplayName } from '@/middleware/adminAuth';
import AdminNav from '@/components/admin/AdminNav';

export const metadata = {
  title: 'Admin Dashboard - HubOfArt',
  description: 'HubOfArt Admin Dashboard',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Require admin authentication
  const adminUser = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-warm-gray">
      {/* Sidebar Navigation */}
      <AdminNav />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-charcoal/10 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-charcoal">Welcome back</h2>
              <p className="text-sm text-charcoal/60">
                Logged in as {getAdminDisplayName(adminUser)}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button className="relative p-2 rounded-lg hover:bg-charcoal/5 transition-colors">
                <svg
                  className="w-6 h-6 text-charcoal"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                <span className="absolute top-1 right-1 w-2 h-2 bg-vibrant-orange rounded-full"></span>
              </button>

              {/* Admin Profile */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-vibrant-orange rounded-full flex items-center justify-center text-white font-bold">
                  {adminUser.firstName?.[0] || adminUser.email[0].toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
