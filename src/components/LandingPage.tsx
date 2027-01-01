import React, { useState } from 'react';
import { ArrowRight, Users, ReceiptText, ShoppingBag, LogOut, Loader2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { HERO_IMAGE } from '../data/catalog';
import { JoinedRoomRef, User } from '../types/cartshare';

interface LandingPageProps {
  authReady: boolean;
  currentUser: User | null;
  joinedRooms: JoinedRoomRef[];
  signingIn: boolean;
  authError: string | null;
  onGoogleSignIn: (nextAction?: 'create' | 'join') => void;
  onSignOut: () => void;
  onNavigateCreate: () => void;
  onNavigateJoin: () => void;
  onOpenRoom: (roomId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  authReady,
  currentUser,
  joinedRooms,
  signingIn,
  authError,
  onGoogleSignIn,
  onSignOut,
  onNavigateCreate,
  onNavigateJoin,
  onOpenRoom,
}) => {
  const [heroError, setHeroError] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Bar Contract: Brand — 4 nav links — 1 primary action */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="whitespace-nowrap shrink-0">
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <button
              type="button"
              onClick={() => (currentUser ? onNavigateCreate() : onGoogleSignIn('create'))}
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Room
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? onNavigateJoin() : onGoogleSignIn('join'))}
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Join Room
            </button>
          </nav>

          <button
            type="button"
            disabled={!authReady || signingIn}
            onClick={() => (currentUser ? onNavigateCreate() : onGoogleSignIn('create'))}
            className="px-4 py-2 text-sm font-medium text-white bg-violet-700 rounded-lg hover:bg-violet-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? 'Create Room' : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Split Hero */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Copy + Google Auth Card */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-violet-700 mb-3">
                Collaborative Shopping Cart Management
              </p>
              <h1
                className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Shop Together. Save Together.
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Coordinate grocery runs with friends, roommates, classmates, or travel
                groups in one real-time shared cart synced across devices. Track every update,
                hit free delivery targets faster, view individual contributions, and print
                clean A4 group receipts.
              </p>

              <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-xl">
                {!authReady ? (
                  <div className="py-6 flex items-center justify-center gap-3 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
                    Connecting to CartShare...
                  </div>
                ) : !currentUser ? (
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Sign in with Google to start
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600">
                      Your rooms and shared carts sync in real time across phones, tablets,
                      and laptops via Cloud Firestore.
                    </p>

                    {authError && (
                      <p className="mt-3 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                        {authError}
                      </p>
                    )}

                    <div className="mt-5 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        disabled={signingIn}
                        onClick={() => onGoogleSignIn()}
                        className="flex-1 inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        {signingIn ? (
                          <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
                        ) : (
                          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="#4285F4"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                        )}
                        {signingIn ? 'Signing in...' : 'Continue with Google'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">Signed in as</p>
                        <h2 className="text-lg font-semibold text-slate-900 truncate">
                          {currentUser.name}
                        </h2>
                        <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign out
                      </button>
                    </div>

                    <div className="mt-5 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={onNavigateCreate}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Create Room
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onNavigateJoin}
                        className="flex-1 px-4 py-2.5 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Join with Code
                      </button>
                    </div>

                    {joinedRooms.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <p className="text-xs font-medium text-slate-500 mb-2.5">
                          Your recent rooms
                        </p>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {joinedRooms.map((ref) => (
                            <button
                              key={ref.roomId}
                              type="button"
                              onClick={() => onOpenRoom(ref.roomId)}
                              className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 text-left transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {ref.roomName}
                                </p>
                                <p className="text-xs text-slate-500 capitalize">
                                  {ref.role}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-semibold text-violet-700 shrink-0">
                                {ref.roomCode}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Editorial Grocery Showcase */}
            <div className="lg:col-span-6">
              <div className="relative w-full h-72 sm:h-96 lg:h-full min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroError ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Fresh everyday groceries arranged on a clean modern kitchen counter"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50 text-slate-600">
                    <ShoppingBag className="w-12 h-12 text-violet-400" />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/35 to-transparent p-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-xs text-slate-200">Real-Time Cloud Sync</p>
                      <p className="text-lg font-semibold font-display">
                        One shared list across every device
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-xs text-slate-200">Example Code</p>
                      <p className="text-base font-semibold tracking-wider">CART2027</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Strip below split hero */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-slate-200 pt-8">
            <div>
              <p className="text-2xl font-bold font-display tabular-nums text-slate-900">10</p>
              <p className="mt-1 text-sm text-slate-600">Ready-to-add grocery essentials</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-display tabular-nums text-slate-900">₹2,000</p>
              <p className="mt-1 text-sm text-slate-600">Configurable free delivery target</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-display text-slate-900">Cloud Sync</p>
              <p className="mt-1 text-sm text-slate-600">Live updates via Cloud Firestore</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-display text-slate-900">A4 Print</p>
              <p className="mt-1 text-sm text-slate-600">Clean itemized group receipt</p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-slate-50 border-y border-slate-200/80 py-14">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How group shopping works
            </h2>
            <p className="mt-2 text-base text-slate-600 max-w-2xl">
              Three straightforward steps to keep everyone’s items, activity, and totals aligned across devices.
            </p>

            <div className="mt-10 grid md:grid-cols-3 gap-8">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-sm font-mono font-medium text-violet-700">01.</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">
                  Create or join a room
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Start a room to get a unique shareable code like CART8X2K, or join an existing
                  group list from any browser or phone.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-sm font-mono font-medium text-violet-700">02.</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">
                  Add items together
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Browse the catalog, search or filter by category, adjust quantities, and
                  watch every participant’s screen update in real time.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <p className="text-sm font-mono font-medium text-violet-700">03.</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">
                  Review and print receipt
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Inspect each member’s item contribution without double counting and generate
                  an A4-ready receipt ready for printing or PDF export.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Modules Overview */}
        <section id="features" className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Shared Cart & Delivery Goal
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Every product displays quantity, unit price, subtotal, and who added it. Admins
                can adjust the free delivery threshold anytime.
              </p>
            </div>
            <div className="flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Activity Log & Contributions
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                See chronological actions for joins, additions, quantity changes, and removals,
                alongside accurate per-participant item value totals.
              </p>
            </div>
            <div className="flex flex-col">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <ReceiptText className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                Clean Printable Receipt
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Dedicated print stylesheet hides sidebars and controls so your group receipt
                prints cleanly on A4 paper with zero clutter.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>CartShare — Collaborative Shopping Cart Management System</p>
          <p>Multi-device sync powered by Cloud Firestore</p>
        </div>
      </footer>
    </div>
  );
};
