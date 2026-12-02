import { Link, NavLink } from "react-router-dom";
import { ExternalLink, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/button";

const tab = ({ isActive }) => `px-3 py-2 text-sm font-medium transition-colors ${isActive ? "text-km-red" : "text-[#333] hover:text-km-red"}`;

export const AdminShell = ({ children, testId }) => {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-km-soft font-inter" data-testid={testId}>
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-3">
        <div className="flex items-center gap-6">
          <Link to="/"><img src="/km/KM-Logo-1024x246.png" alt="KM Foundation" className="h-9 w-auto" /></Link>
          <nav className="flex gap-1">
            <NavLink to="/admin/enquiries" className={tab} data-testid="admin-nav-enquiries">Enquiries</NavLink>
            <NavLink to="/admin/content" className={tab} data-testid="admin-nav-content">Website content</NavLink>
            <NavLink to="/admin/seo" className={tab} data-testid="admin-nav-seo">SEO Management</NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-[#555] hover:text-km-red" data-testid="admin-view-site">View site <ExternalLink className="h-3.5 w-3.5" /></a>
          <span className="hidden text-sm text-[#888] md:inline">{user?.email}</span>
          <Button variant="outline" onClick={logout} className="h-9 rounded-none" data-testid="admin-logout"><LogOut className="mr-2 h-4 w-4" />Logout</Button>
        </div>
      </header>
      {children}
    </div>
  );
};
