import React, { useState } from 'react';
import {
  LayoutGrid,
  ShoppingCart,
  Users,
  Activity,
  PieChart,
  ReceiptText,
  Menu,
  X,
  LogOut,
  PlusCircle,
  KeyRound,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { DashboardTab, Room, User } from '../types/cartshare';
import { formatCurrency, getAvatarTone, getInitials } from '../utils/format';

interface DashboardLayoutProps {
  room: Room;
  currentUser: User;
  activeTab: DashboardTab;
  totalItems: number;
  cartTotal: number;
  onSelectTab: (tab: DashboardTab) => void;
  onSwitchRoomCreate: () => void;
  onSwitchRoomJoin: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  room,
  currentUser,
  activeTab,
  totalItems,
  cartTotal,
  onSelectTab,
  onSwitchRoomCreate,
  onSwitchRoomJoin,
  onLogout,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutGrid className="w-4 h-4" /> },
    {
      id: 'cart',
      label: 'Shared Cart',
      icon: <ShoppingCart className="w-4 h-4" />,
      count: totalItems,
    },
    {
      id: 'participants',
      label: 'Participants',
      icon: <Users className="w-4 h-4" />,
      count: room.members.length,
    },
    { id: 'activity', label: 'Activity Log', icon: <Activity className="w-4 h-4" /> },
    { id: 'expenses', label: 'Expenses', icon: <PieChart className="w-4 h-4" /> },
    { id: 'receipt', label: 'Receipt', icon: <ReceiptText className="w-4 h-4" /> },
  ];

  const handleTabClick = (tab: DashboardTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
        <BrandLogo size="sm" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Room Summary */}
      <div className="px-5 py-4 border-b border-slate-100">
        <p className="text-[11px] font-medium text-slate-500">Active Room</p>
        <p className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
          {room.roomName}
        </p>
        <p className="mt-1 font-mono text-xs font-medium text-violet-700">
          {room.roomCode}
        </p>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-violet-50 text-violet-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className={active ? 'text-violet-700' : 'text-slate-400'}>
                  {item.icon}
                </span>
                {item.label}
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-violet-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
          <p className="px-3 pb-1 text-[11px] font-medium text-slate-400">
            Rooms
          </p>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchRoomCreate();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-slate-400" />
            Create New Room
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchRoomJoin();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-slate-400" />
            Join Another Room
          </button>
        </div>
      </nav>

      {/* Signed-in User Footer */}
      <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarTone(
              currentUser.userId
            )}`}
          >
            {getInitials(currentUser.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {currentUser.name}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {room.roomName}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500">
                Room {room.roomCode} · {room.members.length} participants
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('cart')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="font-mono tabular-nums">{formatCurrency(cartTotal)}</span>
              <span className="hidden sm:inline text-violet-200 font-normal">
                ({totalItems})
              </span>
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
