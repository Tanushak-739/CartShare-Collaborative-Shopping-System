import {
  ActivityRecord,
  CartShareDatabase,
  Room,
  User,
} from '../types/cartshare';

const DB_STORAGE_KEY = 'cartshare_demo_db_v1';
const SESSION_USER_KEY = 'cartshare_session_user_v1';
const SESSION_ROOM_KEY = 'cartshare_session_room_v1';
const SYNC_CHANNEL_NAME = 'cartshare_realtime_sync_v1';

export const DEFAULT_SAMPLE_ROOM_CODE = 'CART2027';

function createInitialSeed(): CartShareDatabase {
  const now = Date.now();
  const minAgo = (m: number) => new Date(now - m * 60000).toISOString();

  const tanusha: User = {
    userId: 'user-tanusha',
    name: 'Tanusha',
    email: 'tanusha@cartshare.demo',
    createdAt: minAgo(240),
  };

  const rahul: User = {
    userId: 'user-rahul',
    name: 'Rahul',
    email: 'rahul@cartshare.demo',
    createdAt: minAgo(180),
  };

  const priya: User = {
    userId: 'user-priya',
    name: 'Priya',
    email: 'priya@cartshare.demo',
    createdAt: minAgo(130),
  };

  // Seeded total = 2*60 (120) + 2*40 (80) + 2*250 (500) + 2*90 (180) + 1*180 (180) + 1*120 (120) + 2*150 (300) + 1*20? No, let's keep exact catalog prices!
  // Rice: 2*250 = 500
  // Cooking Oil: 2*180 = 360
  // Coffee: 2*150 = 300
  // Apples: 1*120 = 120
  // Milk: 2*60 = 120
  // Bread: 1*40 = 40
  // Biscuits: 2*30 = 60
  // Total = 500 + 360 + 300 + 120 + 120 + 40 + 60 = 1500! (₹500 away from ₹2,000 free delivery!)
  const sampleRoom: Room = {
    roomId: 'room-cart2027',
    roomName: 'Flat 4B Weekend Grocery Run',
    roomCode: DEFAULT_SAMPLE_ROOM_CODE,
    createdBy: tanusha.userId,
    createdByName: tanusha.name,
    createdAt: minAgo(240),
    deliveryThreshold: 2000,
    members: [
      {
        userId: tanusha.userId,
        name: tanusha.name,
        email: tanusha.email,
        role: 'admin',
        joinedAt: minAgo(240),
      },
      {
        userId: rahul.userId,
        name: rahul.name,
        email: rahul.email,
        role: 'member',
        joinedAt: minAgo(180),
      },
      {
        userId: priya.userId,
        name: priya.name,
        email: priya.email,
        role: 'member',
        joinedAt: minAgo(130),
      },
    ],
    cartItems: [
      {
        itemId: 'item-seed-milk',
        productId: 'prod-milk',
        productName: 'Milk',
        category: 'Dairy & Eggs',
        unit: '1 L bottle',
        price: 60,
        quantity: 2,
        addedByUserId: tanusha.userId,
        addedBy: tanusha.name,
        updatedAt: minAgo(110),
      },
      {
        itemId: 'item-seed-rice',
        productId: 'prod-rice',
        productName: 'Rice',
        category: 'Staples & Grains',
        unit: '2 kg pack',
        price: 250,
        quantity: 2,
        addedByUserId: rahul.userId,
        addedBy: rahul.name,
        updatedAt: minAgo(95),
      },
      {
        itemId: 'item-seed-oil',
        productId: 'prod-oil',
        productName: 'Cooking Oil',
        category: 'Staples & Grains',
        unit: '1 L bottle',
        price: 180,
        quantity: 2,
        addedByUserId: rahul.userId,
        addedBy: rahul.name,
        updatedAt: minAgo(72),
      },
      {
        itemId: 'item-seed-bread',
        productId: 'prod-bread',
        productName: 'Bread',
        category: 'Bakery & Snacks',
        unit: '400 g loaf',
        price: 40,
        quantity: 1,
        addedByUserId: priya.userId,
        addedBy: priya.name,
        updatedAt: minAgo(58),
      },
      {
        itemId: 'item-seed-apples',
        productId: 'prod-apples',
        productName: 'Apples',
        category: 'Fresh Produce',
        unit: '1 kg bag',
        price: 120,
        quantity: 1,
        addedByUserId: tanusha.userId,
        addedBy: tanusha.name,
        updatedAt: minAgo(45),
      },
      {
        itemId: 'item-seed-biscuits',
        productId: 'prod-biscuits',
        productName: 'Biscuits',
        category: 'Bakery & Snacks',
        unit: '200 g pack',
        price: 30,
        quantity: 2,
        addedByUserId: priya.userId,
        addedBy: priya.name,
        updatedAt: minAgo(28),
      },
      {
        itemId: 'item-seed-coffee',
        productId: 'prod-coffee',
        productName: 'Coffee',
        category: 'Beverages',
        unit: '100 g pouch',
        price: 150,
        quantity: 2,
        addedByUserId: tanusha.userId,
        addedBy: tanusha.name,
        updatedAt: minAgo(14),
      },
    ],
    activities: [
      {
        activityId: 'act-1',
        userId: tanusha.userId,
        userName: tanusha.name,
        action: 'item_added',
        productName: 'Coffee',
        detail: '2 × ₹150',
        timestamp: minAgo(14),
      },
      {
        activityId: 'act-2',
        userId: priya.userId,
        userName: priya.name,
        action: 'item_added',
        productName: 'Biscuits',
        detail: '2 × ₹30',
        timestamp: minAgo(28),
      },
      {
        activityId: 'act-3',
        userId: tanusha.userId,
        userName: tanusha.name,
        action: 'item_added',
        productName: 'Apples',
        detail: '1 × ₹120',
        timestamp: minAgo(45),
      },
      {
        activityId: 'act-4',
        userId: priya.userId,
        userName: priya.name,
        action: 'quantity_increased',
        productName: 'Bread',
        detail: 'Added to shared list',
        timestamp: minAgo(58),
      },
      {
        activityId: 'act-5',
        userId: rahul.userId,
        userName: rahul.name,
        action: 'item_added',
        productName: 'Cooking Oil',
        detail: '2 × ₹180',
        timestamp: minAgo(72),
      },
      {
        activityId: 'act-6',
        userId: rahul.userId,
        userName: rahul.name,
        action: 'item_added',
        productName: 'Rice',
        detail: '2 × ₹250',
        timestamp: minAgo(95),
      },
      {
        activityId: 'act-7',
        userId: tanusha.userId,
        userName: tanusha.name,
        action: 'item_added',
        productName: 'Milk',
        detail: '2 × ₹60',
        timestamp: minAgo(110),
      },
      {
        activityId: 'act-8',
        userId: priya.userId,
        userName: priya.name,
        action: 'member_joined',
        timestamp: minAgo(130),
      },
      {
        activityId: 'act-9',
        userId: rahul.userId,
        userName: rahul.name,
        action: 'member_joined',
        timestamp: minAgo(180),
      },
      {
        activityId: 'act-10',
        userId: tanusha.userId,
        userName: tanusha.name,
        action: 'room_created',
        detail: 'Room code CART2027',
        timestamp: minAgo(240),
      },
    ],
  };

  return {
    users: {
      [tanusha.userId]: tanusha,
      [rahul.userId]: rahul,
      [priya.userId]: priya,
    },
    rooms: {
      [sampleRoom.roomId]: sampleRoom,
    },
  };
}

export function loadDatabase(): CartShareDatabase {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeed();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as CartShareDatabase;
    if (!parsed || typeof parsed !== 'object' || !parsed.rooms || !parsed.users) {
      const seed = createInitialSeed();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createInitialSeed();
  }
}

export function saveDatabase(db: CartShareDatabase): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.postMessage({ type: 'db_updated', updatedAt: Date.now() });
      channel.close();
    }
  } catch {
    // Ignore storage quota errors gracefully in restricted environments.
  }
}

export function subscribeDatabaseSync(onUpdate: (db: CartShareDatabase) => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === DB_STORAGE_KEY && event.newValue) {
      try {
        onUpdate(JSON.parse(event.newValue) as CartShareDatabase);
      } catch {
        onUpdate(loadDatabase());
      }
    }
  };

  window.addEventListener('storage', handleStorage);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data?.type === 'db_updated') {
        onUpdate(loadDatabase());
      }
    };
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      channel.close();
    }
  };
}

export function loadSessionUser(): User | null {
  try {
    const raw = window.localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    return parsed?.userId && parsed?.name ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSessionUser(user: User | null): void {
  try {
    if (user) {
      window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(SESSION_USER_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadActiveRoomId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_ROOM_KEY);
  } catch {
    return null;
  }
}

export function saveActiveRoomId(roomId: string | null): void {
  try {
    if (roomId) {
      window.localStorage.setItem(SESSION_ROOM_KEY, roomId);
    } else {
      window.localStorage.removeItem(SESSION_ROOM_KEY);
    }
  } catch {
    // Ignore
  }
}

export function findRoomByCode(db: CartShareDatabase, code: string): Room | null {
  const normalized = code.trim().toUpperCase();
  return (
    Object.values(db.rooms).find(
      (room) => room.roomCode.toUpperCase() === normalized
    ) || null
  );
}

export function describeActivity(activity: ActivityRecord): string {
  switch (activity.action) {
    case 'room_created':
      return `created the shopping room${activity.detail ? ` (${activity.detail})` : ''}`;
    case 'member_joined':
      return 'joined the room';
    case 'member_left':
      return 'left the room';
    case 'item_added':
      return `added ${activity.productName ?? 'an item'} to the cart`;
    case 'item_removed':
      return `removed ${activity.productName ?? 'an item'} from the cart`;
    case 'quantity_increased':
      return `increased ${activity.productName ?? 'an item'} quantity`;
    case 'quantity_decreased':
      return `decreased ${activity.productName ?? 'an item'} quantity`;
    case 'price_updated':
      return `updated ${activity.productName ?? 'an item'} price`;
    case 'threshold_updated':
      return `updated the free delivery target`;
    default:
      return 'updated the shopping cart';
  }
}

export function resetDemoDatabase(): CartShareDatabase {
  const seed = createInitialSeed();
  saveDatabase(seed);
  return seed;
}
