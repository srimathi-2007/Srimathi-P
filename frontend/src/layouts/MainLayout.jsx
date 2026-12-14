import { useState } from "react";
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Footer from "../components/common/Footer";
import Notification from "../components/common/Notification";

export default function MainLayout({ title, breadcrumb, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          pageTitle={title}
          breadcrumb={breadcrumb}
          onToggleMobileSidebar={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-6 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
        <Footer />
      </div>

      <Notification />
    </div>
  );
}
