import { Outlet } from 'react-router-dom';
import TopNav from './TopNav';
import Sidebar from './Sidebar';
import { SidebarProvider } from './SidebarContext';

export default function Layout() {
  return (
    <SidebarProvider>
      <div className="h-screen w-screen flex overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <TopNav />
          <main className="flex-1 overflow-y-auto relative z-10 p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
