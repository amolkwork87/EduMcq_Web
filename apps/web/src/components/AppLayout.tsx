import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { Badge } from 'primereact/badge';
import { Ripple } from 'primereact/ripple';
import { useAuth } from '../context/AuthContext';
import '../styles/AppLayout.css';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  badge?: number;
  adminOnly?: boolean;
  separator?: boolean;
}

const navItems: NavItem[] = [
  // ── Common (both Admin & User) ──
 

  // ── User-only ──
  { label: 'Dashboard', icon: 'pi pi-home', path: '/app/dashboard', adminOnly: false },
  { label: 'Mock Tests', icon: 'pi pi-file', path: '/app/mock-tests',adminOnly: false  },
  { label: 'Quiz Library', icon: 'pi pi-book', path: '/app/quizzes', adminOnly: false },
  { label: 'My Progress', icon: 'pi pi-chart-line', path: '/app/progress', adminOnly: false },  
  { label: 'Bookmarks', icon: 'pi pi-bookmark', path: '/app/bookmarks',adminOnly: false  },
  { label: 'Leaderboard', icon: 'pi pi-star', path: '/app/leaderboard',adminOnly: false  },
  { label: 'Subscription', icon: 'pi pi-credit-card', path: '/app/subscription',adminOnly: false  },
  { label: 'Profile & Settings', icon: 'pi pi-user', path: '/app/profile' },
  { label: 'Articles', icon: 'pi pi-book', path: '/app/article', adminOnly: false },
  

  

  // ── Admin-only ──
  { label: 'Dashboard', icon: 'pi pi-home', path: '/app/admin/dashboard', adminOnly: true },
  { label: 'Bulk Upload', icon: 'pi pi-upload', path: '/app/admin/bulk-upload', adminOnly: true },
  // { label: 'Question Bank', icon: 'pi pi-database', path: '/app/admin/questions', adminOnly: true },
  { label: 'Image Upload', icon: 'pi pi-image', path: '/app/admin/image-upload', adminOnly: true },
  { label: 'Test Builder', icon: 'pi pi-wrench', path: '/app/admin/test-builder', adminOnly: true },
  // { label: 'Results', icon: 'pi pi-chart-bar', path: '/app/admin/results', adminOnly: true },
  { label: 'Manage Users', icon: 'pi pi-users', path: '/app/admin/users', adminOnly: true },
  { label: 'Master Data', icon: 'pi pi-shield', path: '/app/admin/master-data', adminOnly: true },
  { label: 'Articles', icon: 'pi pi-book', path: '/app/admin/article', adminOnly: true },
  
  { label: 'Settings', icon: 'pi pi-cog', path: '/app/admin/settings', adminOnly: true },
];

export default function AppLayout() 
{
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const menuRef = React.useRef<Menu>(null);

  const isAdmin = user?.role.toLowerCase() ===  'admin';

  const filteredNavItems = navItems.filter((item) => {
  if (item.adminOnly) return isAdmin;
  // Optional: hide pure user items from admin if you want a cleaner admin menu
  else return !isAdmin;
  
});

  const userMenuItems = [
    {
      label: 'My Profile',
      icon: 'pi pi-user',
      command: () => navigate('/profile'),
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => navigate('/settings'),
    },
    { separator: true },
    {
      label: 'Sign Out',
      icon: 'pi pi-sign-out',
      command: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  function NavLinks()
  {
    console.log('📋 NavLinks rendering...');
    const userItems = filteredNavItems.filter((item) => !item.adminOnly);
    const adminItems = filteredNavItems.filter((item) => item.adminOnly); 
    return (
      <nav className="nav-links">
        <ul>
          {userItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`nav-link p-ripple ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => setSidebarVisible(false)}
              >
                <i className={item.icon} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <Badge value={item.badge} severity="danger" className="ml-auto" />
                )}
                <Ripple />
              </Link>
            </li>
          ))}

          {isAdmin && adminItems.length > 0 && (
            <>
              <li className="nav-section-label">
                <span>Admin Panel</span>
              </li>
              {adminItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`nav-link p-ripple admin-link ${location.pathname === item.path ? 'active' : ''}`}
                    onClick={() => setSidebarVisible(false)}
                  >
                    <i className={item.icon} />
                    <span>{item.label}</span>
                    <Ripple />
                  </Link>
                </li>
              ))}
            </>
          )}
        </ul>
      </nav>
    );
  }

  function SidebarContent() {
  return (
    <div className="sidebar-content">
      <div className="sidebar-logo">
        <span className="logo-icon">E</span>
        <span className="logo-text">EduMCQ</span>
      </div>

      <div className="sidebar-user-card">
        <div className="user-info">
          <p className="user-name">{`${user?.name}`}</p>
          <span className={`role-badge ${isAdmin ? 'admin' : 'user'}`}>
            {isAdmin ? 'Admin' : 'Student'}
          </span>
        </div>
      </div>

      {!isAdmin && user && (
        <div className="question-quota">
          <div className="quota-header">
            <span>Questions Used</span>
            <span className="quota-count">
              {/* {user.questionsUsedThisMonth}/{user.totalQuestionsAllowed} */}
            </span>
          </div>
          <div className="quota-bar">
            <div
              className="quota-fill"
              style={{
                width: `${Math.min(
                  // (user.questionsUsedThisMonth / user.totalQuestionsAllowed) * 100,
                  100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      <NavLinks />

      <div className="sidebar-footer">
        <button
          className="logout-btn p-ripple"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <i className="pi pi-sign-out" />
          <span>Sign Out</span>
          <Ripple />
        </button>
      </div>
    </div>
  );
}

  return (
    <div className="app-layout">
      {/* Desktop sidebar */}
      <aside className="desktop-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <Sidebar
        visible={sidebarVisible}
        onHide={() => setSidebarVisible(false)}
        className="mobile-sidebar-panel"
      >
        <SidebarContent />
      </Sidebar>

      {/* Main content area */}
      <div className="main-area">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <Button
              icon="pi pi-bars"
              text
              className="mobile-menu-btn"
              onClick={() => setSidebarVisible(true)}
              aria-label="Open menu"
            />
            <h2 className="page-title">
              {filteredNavItems.find((i) => i.path === location.pathname)?.label || 'EduMCQ'}
            </h2>
          </div>

          <div className="topbar-right">
            <Button
              icon="pi pi-bell"
              text
              rounded
              className="notification-btn"
              aria-label="Notifications"
            />

            <div
              className="topbar-user"
              onClick={(e) => menuRef.current?.toggle(e)}
              aria-controls="user-menu"
            >
              <Avatar
                label={`${user?.firstName?.[0]}${user?.lastName?.[0]}`}
                shape="circle"
                size="normal"
                className="user-avatar-sm"
              />
              <span className="topbar-username">
                {user?.username || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User'}
              </span>
              <i className="pi pi-chevron-down" />
            </div>
            <Menu ref={menuRef} model={userMenuItems} popup id="user-menu" />
          </div>
        </header>

        {/* Page content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
