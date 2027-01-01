import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import {
  ActivityRecord,
  AppView,
  CartItem,
  CatalogProduct,
  DashboardTab,
  JoinedRoomRef,
  Room,
  RoomMember,
  ToastMessage,
  User,
} from './types/cartshare';
import { generateId } from './utils/format';
import { loadActiveRoomId, saveActiveRoomId } from './utils/storage';
import {
  auth,
  getQuotaUpgradeUrl,
  googleProvider,
  isQuotaExceededError,
  testConnection,
} from './lib/firebase';
import {
  addOrIncrementCartItem,
  createSharedRoom,
  ensureUserProfile,
  fetchJoinedRooms,
  joinSharedRoom,
  leaveSharedRoom,
  lookupRoomByCode,
  removeCartItem,
  subscribeToRoom,
  updateCartItemPrice,
  updateCartItemQuantity,
  updateDeliveryThreshold,
} from './lib/firestoreService';
import { LandingPage } from './components/LandingPage';
import { CreateRoomView } from './components/CreateRoomView';
import { JoinRoomView } from './components/JoinRoomView';
import { DashboardLayout } from './components/DashboardLayout';
import { OverviewTab } from './components/OverviewTab';
import { CartTab } from './components/CartTab';
import { ParticipantsTab } from './components/ParticipantsTab';
import { ActivityTab } from './components/ActivityTab';
import { ExpensesTab } from './components/ExpensesTab';
import { ReceiptTab } from './components/ReceiptTab';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmModal } from './components/ConfirmModal';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [joinedRooms, setJoinedRooms] = useState<JoinedRoomRef[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => loadActiveRoomId());
  const [roomMeta, setRoomMeta] = useState<Omit<Room, 'members' | 'cartItems' | 'activities'> | null>(null);
  const [roomMembers, setRoomMembers] = useState<RoomMember[]>([]);
  const [roomCartItems, setRoomCartItems] = useState<CartItem[]>([]);
  const [roomActivities, setRoomActivities] = useState<ActivityRecord[]>([]);
  const [roomLoading, setRoomLoading] = useState(false);
  const [view, setView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const pendingNextViewRef = useRef<'create' | 'join' | null>(null);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reportError = useCallback(
    (error: unknown, fallbackMessage: string) => {
      if (isQuotaExceededError(error)) {
        pushToast(
          'error',
          `Firestore daily quota exceeded. It resets at midnight Pacific. Upgrade: ${getQuotaUpgradeUrl()}`
        );
        return;
      }
      pushToast('error', fallbackMessage);
    },
    [pushToast]
  );

  // Startup connectivity probe required for Firestore configuration validation.
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setJoinedRooms([]);
        setRoomMeta(null);
        setRoomMembers([]);
        setRoomCartItems([]);
        setRoomActivities([]);
        setActiveRoomId(null);
        saveActiveRoomId(null);
        setView('landing');
        setAuthReady(true);
        return;
      }

      try {
        const profile = await ensureUserProfile(firebaseUser);
        setCurrentUser(profile);
        setAuthError(null);

        const rooms = await fetchJoinedRooms(profile.userId);
        setJoinedRooms(rooms);

        const savedRoomId = loadActiveRoomId();
        const nextView = pendingNextViewRef.current;
        if (nextView === 'create') {
          pendingNextViewRef.current = null;
          setView('create-room');
        } else if (nextView === 'join') {
          pendingNextViewRef.current = null;
          setView('join-room');
        } else if (savedRoomId && rooms.some((r) => r.roomId === savedRoomId)) {
          setActiveRoomId(savedRoomId);
          setView('dashboard');
        }
      } catch (error) {
        reportError(error, 'Could not load your account profile from Firestore.');
      } finally {
        setAuthReady(true);
      }
    });

    return unsub;
  }, [reportError]);

  // Real-time Firestore room subscription (gated on authReady + user + activeRoomId)
  const uid = currentUser?.userId;
  useEffect(() => {
    if (!authReady || !uid || !activeRoomId || view !== 'dashboard') {
      return;
    }

    setRoomLoading(true);
    let firstMeta = false;
    const unsubscribe = subscribeToRoom(activeRoomId, {
      onRoomMeta: (meta) => {
        setRoomMeta(meta);
        if (!firstMeta) {
          firstMeta = true;
          setRoomLoading(false);
        }
        if (!meta) {
          setActiveRoomId(null);
          saveActiveRoomId(null);
          setView('join-room');
          pushToast('info', 'This shopping room is no longer available.');
        }
      },
      onMembers: (members) => {
        setRoomMembers(members);
      },
      onCartItems: (items) => {
        setRoomCartItems(items);
      },
      onActivities: (records) => {
        setRoomActivities(records);
      },
      onError: (err) => {
        setRoomLoading(false);
        reportError(err, 'Lost connection to this room. Check your permissions or network.');
      },
    });

    return () => {
      unsubscribe();
    };
  }, [authReady, uid, activeRoomId, view, pushToast, reportError]);

  const activeRoom: Room | null = useMemo(() => {
    if (!roomMeta) return null;
    return {
      ...roomMeta,
      members: roomMembers,
      cartItems: roomCartItems,
      activities: roomActivities,
    };
  }, [roomMeta, roomMembers, roomCartItems, roomActivities]);

  const cartTotal = useMemo(() => {
    return roomCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [roomCartItems]);

  const totalItems = useMemo(() => {
    return roomCartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [roomCartItems]);

  const isAdmin = useMemo(() => {
    if (!activeRoom || !currentUser) return false;
    return activeRoom.createdBy === currentUser.userId;
  }, [activeRoom, currentUser]);

  const existingCodes = useMemo(() => joinedRooms.map((r) => r.roomCode), [joinedRooms]);

  const handleCopyText = useCallback(
    async (text: string, label?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        pushToast('success', label || `Copied ${text}`);
      } catch {
        pushToast('info', `Room code: ${text}`);
      }
    },
    [pushToast]
  );

  const handleGoogleSignIn = async (nextAction?: 'create' | 'join') => {
    setSigningIn(true);
    setAuthError(null);
    if (nextAction) {
      pendingNextViewRef.current = nextAction;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      pendingNextViewRef.current = null;
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (message.includes('popup-blocked')) {
        setAuthError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setAuthError('Could not sign in with Google. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      pushToast('info', 'Signed out cleanly.');
    } catch {
      pushToast('error', 'Failed to sign out. Please try again.');
    }
  };

  const refreshJoinedRooms = useCallback(async (userId: string) => {
    try {
      const list = await fetchJoinedRooms(userId);
      setJoinedRooms(list);
    } catch (error) {
      reportError(error, 'Could not refresh your room list.');
    }
  }, [reportError]);

  const handleCreateRoom = async (
    roomName: string,
    roomCode: string,
    withStarterItems: boolean
  ): Promise<Room | null> => {
    if (!currentUser) return null;
    try {
      const created = await createSharedRoom({
        user: currentUser,
        roomName,
        roomCode,
        withStarterItems,
      });
      await refreshJoinedRooms(currentUser.userId);
      pushToast('success', `Room "${roomName}" created with code ${created.roomCode}`);
      return created;
    } catch (error) {
      reportError(error, 'Could not create shopping room. Please try again.');
      return null;
    }
  };

  const handleOpenRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    saveActiveRoomId(roomId);
    setActiveTab('overview');
    setView('dashboard');
  };

  const handleLookupRoom = async (code: string) => {
    try {
      return await lookupRoomByCode(code);
    } catch (error) {
      reportError(error, 'Unable to verify room code right now.');
      return null;
    }
  };

  const handleJoinRoom = async (roomCode: string): Promise<{ error?: string }> => {
    if (!currentUser) return { error: 'Please sign in first.' };
    try {
      const res = await joinSharedRoom({ user: currentUser, roomCode });
      if ('error' in res) {
        return { error: res.error };
      }
      await refreshJoinedRooms(currentUser.userId);
      handleOpenRoom(res.lookup.roomId);
      pushToast(
        res.joined ? 'success' : 'info',
        res.joined
          ? `Joined ${res.lookup.roomName}`
          : `Welcome back to ${res.lookup.roomName}`
      );
      return {};
    } catch (error) {
      reportError(error, 'Unable to join room right now.');
      return { error: 'Could not join room. Please check your connection and try again.' };
    }
  };

  const handleAddProduct = async (product: CatalogProduct) => {
    if (!activeRoom || !currentUser) return;
    try {
      const status = await addOrIncrementCartItem(currentUser, activeRoom, product);
      if (status === 'limit') {
        pushToast('error', 'Maximum quantity per line item is 99.');
      } else {
        pushToast('success', `${product.name} added to the shared cart.`);
      }
    } catch (error) {
      reportError(error, `Could not add ${product.name}.`);
    }
  };

  const handleUpdateQuantity = async (itemId: string, delta: number) => {
    if (!activeRoom || !currentUser) return;
    const item = activeRoom.cartItems.find((i) => i.itemId === itemId);
    if (!item) return;
    try {
      await updateCartItemQuantity(currentUser, activeRoom.roomId, item, delta);
    } catch (error) {
      reportError(error, 'Could not update item quantity.');
    }
  };

  const handleUpdatePrice = async (itemId: string, nextPrice: number) => {
    if (!activeRoom || !currentUser) return;
    const item = activeRoom.cartItems.find((i) => i.itemId === itemId);
    if (!item) return;
    try {
      await updateCartItemPrice(currentUser, activeRoom.roomId, item, nextPrice);
      pushToast('success', 'Item price updated across all devices.');
    } catch (error) {
      reportError(error, 'Only the item owner or room admin can edit unit price.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!activeRoom || !currentUser) return;
    const item = activeRoom.cartItems.find((i) => i.itemId === itemId);
    if (!item) return;
    try {
      await removeCartItem(currentUser, activeRoom.roomId, item);
      pushToast('info', `${item.productName} removed from the cart.`);
    } catch (error) {
      reportError(error, 'Could not remove item from the cart.');
    }
  };

  const handleUpdateThreshold = async (nextThreshold: number) => {
    if (!activeRoom || !currentUser) return;
    try {
      await updateDeliveryThreshold(currentUser, activeRoom, nextThreshold);
      pushToast(
        'success',
        `Free delivery target updated to ₹${nextThreshold.toLocaleString('en-IN')}.`
      );
    } catch (error) {
      reportError(error, 'Only the room admin can update the free delivery target.');
    }
  };

  const handleConfirmLeaveRoom = async () => {
    setLeaveConfirmOpen(false);
    if (!activeRoom || !currentUser) return;
    const leftName = activeRoom.roomName;
    try {
      await leaveSharedRoom(currentUser, activeRoom);
      await refreshJoinedRooms(currentUser.userId);
      setActiveRoomId(null);
      setRoomMeta(null);
      setRoomMembers([]);
      setRoomCartItems([]);
      setRoomActivities([]);
      saveActiveRoomId(null);
      setView('join-room');
      pushToast('info', `You left ${leftName}.`);
    } catch (error) {
      reportError(error, 'Could not leave room.');
    }
  };

  return (
    <>
      {view === 'landing' && (
        <LandingPage
          authReady={authReady}
          currentUser={currentUser}
          joinedRooms={joinedRooms}
          signingIn={signingIn}
          authError={authError}
          onGoogleSignIn={handleGoogleSignIn}
          onSignOut={handleSignOut}
          onNavigateCreate={() => setView('create-room')}
          onNavigateJoin={() => setView('join-room')}
          onOpenRoom={handleOpenRoom}
        />
      )}

      {view === 'create-room' && currentUser && (
        <CreateRoomView
          currentUser={currentUser}
          existingCodes={existingCodes}
          onCreateRoom={handleCreateRoom}
          onEnterRoom={handleOpenRoom}
          onBack={() => setView(activeRoom ? 'dashboard' : 'landing')}
          onCopy={handleCopyText}
        />
      )}

      {view === 'join-room' && currentUser && (
        <JoinRoomView
          currentUser={currentUser}
          joinedRooms={joinedRooms}
          onLookupRoom={handleLookupRoom}
          onJoinRoom={handleJoinRoom}
          onOpenRoom={handleOpenRoom}
          onBack={() => setView(activeRoom ? 'dashboard' : 'landing')}
        />
      )}

      {view === 'dashboard' && currentUser && (!activeRoom || roomLoading) && (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-violet-700" />
            Loading shared shopping room...
          </div>
        </div>
      )}

      {view === 'dashboard' && currentUser && activeRoom && !roomLoading && (
        <DashboardLayout
          room={activeRoom}
          currentUser={currentUser}
          activeTab={activeTab}
          totalItems={totalItems}
          cartTotal={cartTotal}
          onSelectTab={setActiveTab}
          onSwitchRoomCreate={() => setView('create-room')}
          onSwitchRoomJoin={() => setView('join-room')}
          onLogout={handleSignOut}
        >
          {activeTab === 'overview' && (
            <OverviewTab
              room={activeRoom}
              totalItems={totalItems}
              cartTotal={cartTotal}
              isAdmin={isAdmin}
              onAddProduct={handleAddProduct}
              onUpdateThreshold={handleUpdateThreshold}
              onNavigateTab={setActiveTab}
              onCopyCode={(code) => handleCopyText(code, `Room code ${code} copied`)}
            />
          )}

          {activeTab === 'cart' && (
            <CartTab
              room={activeRoom}
              currentUser={currentUser}
              isAdmin={isAdmin}
              cartTotal={cartTotal}
              totalItems={totalItems}
              onUpdateQuantity={handleUpdateQuantity}
              onUpdatePrice={handleUpdatePrice}
              onRemoveItem={handleRemoveItem}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'participants' && (
            <ParticipantsTab
              room={activeRoom}
              currentUser={currentUser}
              onCopyCode={(code) => handleCopyText(code, `Room code ${code} copied`)}
              onLeaveRoomClick={() => setLeaveConfirmOpen(true)}
            />
          )}

          {activeTab === 'activity' && <ActivityTab room={activeRoom} />}

          {activeTab === 'expenses' && (
            <ExpensesTab room={activeRoom} cartTotal={cartTotal} />
          )}

          {activeTab === 'receipt' && (
            <ReceiptTab
              room={activeRoom}
              cartTotal={cartTotal}
              totalItems={totalItems}
              onReceiptGenerated={() =>
                pushToast('success', 'Receipt refreshed with latest cart totals.')
              }
            />
          )}
        </DashboardLayout>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <ConfirmModal
        open={leaveConfirmOpen}
        title="Leave this shopping room?"
        description={
          activeRoom
            ? `You will be removed from "${activeRoom.roomName}". You can rejoin anytime using room code ${activeRoom.roomCode}.`
            : 'Leave this shopping room?'
        }
        confirmLabel="Leave Room"
        destructive
        onConfirm={handleConfirmLeaveRoom}
        onCancel={() => setLeaveConfirmOpen(false)}
      />
    </>
  );
}
