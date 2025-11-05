
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Repeat, Bell, LogOut } from 'lucide-react';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-700 text-white'
        : 'text-indigo-100 hover:bg-indigo-500 hover:bg-opacity-75'
    }`;

  return (
    <header className="bg-indigo-600 shadow-md">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-white tracking-tight">SlotSwapper</h1>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <NavLink to="/dashboard" className={navLinkClasses}>
                  <Calendar className="mr-2 h-4 w-4" />
                  My Calendar
                </NavLink>
                <NavLink to="/marketplace" className={navLinkClasses}>
                  <Repeat className="mr-2 h-4 w-4" />
                  Marketplace
                </NavLink>
                <NavLink to="/requests" className={navLinkClasses}>
                  <Bell className="mr-2 h-4 w-4" />
                  Requests
                </NavLink>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6">
              <span className="text-indigo-100 mr-4">Welcome, {user?.name}</span>
              <button
                onClick={logout}
                className="p-2 bg-indigo-700 text-indigo-100 rounded-full hover:bg-indigo-500 hover:bg-opacity-75 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-indigo-600 focus:ring-white"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
