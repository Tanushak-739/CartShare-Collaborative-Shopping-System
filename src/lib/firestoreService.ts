import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  writeBatch,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import {
  ActivityAction,
  ActivityRecord,
  CartItem,
  CatalogProduct,
  JoinedRoomRef,
  Room,
  RoomCodeLookup,
  RoomMember,
  User,
} from '../types/cartshare';
import { PRODUCT_CATALOG } from '../data/catalog';
import { generateId, generateRoomCode } from '../utils/format';
import { db, handleFirestoreError, OperationType } from './firebase';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function ensureUserProfile(firebaseUser: FirebaseUser): Promise<User> {
  const path = `users/${firebaseUser.uid}`;
  const ref = doc(db, 'users', firebaseUser.uid);
  const safeName = clampString(
    firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Shopper',
    60
  );
  const safeEmail = clampString(firebaseUser.email || '', 120);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: firebaseUser.uid,
        name: safeName.length >= 2 ? safeName : 'Shopper',
        email: safeEmail,
        createdAt: serverTimestamp(),
      });
      return {
        userId: firebaseUser.uid,
        name: safeName.length >= 2 ? safeName : 'Shopper',
        email: safeEmail,
        createdAt: new Date().toISOString(),
      };
    }

    const data = snap.data();
    return {
      userId: firebaseUser.uid,
      name: typeof data.name === 'string' && data.name.length >= 2 ? data.name : safeName,
      email: typeof data.email === 'string' ? data.email : safeEmail,
      createdAt: toIsoString(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchJoinedRooms(userId: string): Promise<JoinedRoomRef[]> {
  const path = `users/${userId}/joinedRooms`;
  try {
    const q = query(
      collection(db, 'users', userId, 'joinedRooms'),
      orderBy('joinedAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        roomId: String(data.roomId),
        roomCode: String(data.roomCode),
        roomName: String(data.roomName),
        role: data.role === 'admin' ? 'admin' : 'member',
        joinedAt: toIsoString(data.joinedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function lookupRoomByCode(code: string): Promise<RoomCodeLookup | null> {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(normalized)) {
    return null;
  }
  const path = `roomCodes/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'roomCodes', normalized));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      roomCode: String(data.roomCode),
      roomId: String(data.roomId),
      roomName: String(data.roomName),
      createdBy: String(data.createdBy),
      createdByName: String(data.createdByName),
      createdAt: toIsoString(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function reserveUniqueRoomCode(preferred?: string): Promise<string> {
  const candidates = preferred ? [preferred.toUpperCase()] : [];
  for (let i = 0; i < 6; i++) {
    candidates.push(generateRoomCode(candidates));
  }
  for (const code of candidates) {
    const existing = await lookupRoomByCode(code);
    if (!existing) {
      return code;
    }
  }
  return `CART${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export async function createSharedRoom(params: {
  user: User;
  roomName: string;
  roomCode: string;
  withStarterItems?: boolean;
}): Promise<Room> {
  const { user, withStarterItems = false } = params;
  const safeRoomName = clampString(params.roomName, 60);
  const safeCode = await reserveUniqueRoomCode(params.roomCode);
  const roomId = generateId('room');
  const activityId = generateId('act');
  const nowIso = new Date().toISOString();

  const path = `rooms/${roomId}`;
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'rooms', roomId), {
      roomId,
      roomName: safeRoomName,
      roomCode: safeCode,
      createdBy: user.userId,
      createdByName: clampString(user.name, 60),
      deliveryThreshold: 2000,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'roomCodes', safeCode), {
      roomCode: safeCode,
      roomId,
      roomName: safeRoomName,
      createdBy: user.userId,
      createdByName: clampString(user.name, 60),
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'rooms', roomId, 'members', user.userId), {
      userId: user.userId,
      name: clampString(user.name, 60),
      role: 'admin',
      joinedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'users', user.userId, 'joinedRooms', roomId), {
      roomId,
      roomCode: safeCode,
      roomName: safeRoomName,
      role: 'admin',
      joinedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'rooms', roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'room_created' as ActivityAction,
      detail: `Room code ${safeCode}`,
      timestamp: serverTimestamp(),
    });

    await batch.commit();

    if (withStarterItems) {
      const starterBatch = writeBatch(db);
      const starterDefs: Array<{ id: string; qty: number }> = [
        { id: 'prod-milk', qty: 2 },
        { id: 'prod-rice', qty: 1 },
        { id: 'prod-bread', qty: 1 },
        { id: 'prod-apples', qty: 1 },
        { id: 'prod-coffee', qty: 1 },
      ];
      for (const s of starterDefs) {
        const product = PRODUCT_CATALOG.find((p) => p.id === s.id);
        if (!product) continue;
        const itemId = generateId('item');
        starterBatch.set(doc(db, 'rooms', roomId, 'cartItems', itemId), {
          itemId,
          productId: product.id,
          productName: product.name,
          category: product.category,
          unit: product.unit,
          price: product.price,
          quantity: s.qty,
          addedByUserId: user.userId,
          addedBy: clampString(user.name, 60),
          updatedAt: serverTimestamp(),
        });
      }
      const starterActId = generateId('act');
      starterBatch.set(doc(db, 'rooms', roomId, 'activities', starterActId), {
        activityId: starterActId,
        userId: user.userId,
        userName: clampString(user.name, 60),
        action: 'item_added' as ActivityAction,
        productName: 'starter essentials',
        detail: '5 sample products added',
        timestamp: serverTimestamp(),
      });
      await starterBatch.commit();
    }

    return {
      roomId,
      roomName: safeRoomName,
      roomCode: safeCode,
      createdBy: user.userId,
      createdByName: user.name,
      createdAt: nowIso,
      deliveryThreshold: 2000,
      members: [
        {
          userId: user.userId,
          name: user.name,
          role: 'admin',
          joinedAt: nowIso,
        },
      ],
      cartItems: [],
      activities: [
        {
          activityId,
          userId: user.userId,
          userName: user.name,
          action: 'room_created',
          detail: `Room code ${safeCode}`,
          timestamp: nowIso,
        },
      ],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinSharedRoom(params: {
  user: User;
  roomCode: string;
}): Promise<{ lookup: RoomCodeLookup; joined: boolean } | { error: string }> {
  const normalized = params.roomCode.trim().toUpperCase();
  const lookup = await lookupRoomByCode(normalized);
  if (!lookup) {
    return {
      error: `No room found with code "${normalized}". Double-check the code or create a new room.`,
    };
  }

  const { user } = params;
  const memberPath = `rooms/${lookup.roomId}/members/${user.userId}`;
  try {
    const memberSnap = await getDoc(doc(db, 'rooms', lookup.roomId, 'members', user.userId));
    if (memberSnap.exists()) {
      return { lookup, joined: false };
    }

    const isCreator = lookup.createdBy === user.userId;
    const role: 'admin' | 'member' = isCreator ? 'admin' : 'member';
    const activityId = generateId('act');

    const batch = writeBatch(db);
    batch.set(doc(db, 'rooms', lookup.roomId, 'members', user.userId), {
      userId: user.userId,
      name: clampString(user.name, 60),
      role,
      joinedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.userId, 'joinedRooms', lookup.roomId), {
      roomId: lookup.roomId,
      roomCode: lookup.roomCode,
      roomName: lookup.roomName,
      role,
      joinedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', lookup.roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'member_joined' as ActivityAction,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
    return { lookup, joined: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memberPath);
  }
}

export async function leaveSharedRoom(user: User, room: Room): Promise<void> {
  const path = `rooms/${room.roomId}/members/${user.userId}`;
  try {
    const batch = writeBatch(db);
    const activityId = generateId('act');
    batch.set(doc(db, 'rooms', room.roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'member_left' as ActivityAction,
      timestamp: serverTimestamp(),
    });
    batch.delete(doc(db, 'rooms', room.roomId, 'members', user.userId));
    batch.delete(doc(db, 'users', user.userId, 'joinedRooms', room.roomId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addOrIncrementCartItem(
  user: User,
  room: Room,
  product: CatalogProduct
): Promise<'added' | 'incremented' | 'limit'> {
  const existing = room.cartItems.find(
    (i) => i.productId === product.id && i.addedByUserId === user.userId
  );

  const activityId = generateId('act');
  const safeUserName = clampString(user.name, 60);

  if (existing) {
    if (existing.quantity >= 99) {
      return 'limit';
    }
    const nextQty = existing.quantity + 1;
    const itemPath = `rooms/${room.roomId}/cartItems/${existing.itemId}`;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'rooms', room.roomId, 'cartItems', existing.itemId), {
        quantity: nextQty,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'rooms', room.roomId, 'activities', activityId), {
        activityId,
        userId: user.userId,
        userName: safeUserName,
        action: 'quantity_increased' as ActivityAction,
        productName: product.name,
        detail: `Now ${nextQty} × ₹${existing.price}`,
        timestamp: serverTimestamp(),
      });
      await batch.commit();
      return 'incremented';
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, itemPath);
    }
  }

  const itemId = generateId('item');
  const itemPath = `rooms/${room.roomId}/cartItems/${itemId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'rooms', room.roomId, 'cartItems', itemId), {
      itemId,
      productId: product.id,
      productName: clampString(product.name, 80),
      category: product.category,
      unit: clampString(product.unit, 40),
      price: product.price,
      quantity: 1,
      addedByUserId: user.userId,
      addedBy: safeUserName,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', room.roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: safeUserName,
      action: 'item_added' as ActivityAction,
      productName: product.name,
      detail: `1 × ₹${product.price}`,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
    return 'added';
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, itemPath);
  }
}

export async function updateCartItemQuantity(
  user: User,
  roomId: string,
  item: CartItem,
  delta: number
): Promise<void> {
  const nextQty = item.quantity + delta;
  if (nextQty < 1 || nextQty > 99) return;
  const path = `rooms/${roomId}/cartItems/${item.itemId}`;
  try {
    const activityId = generateId('act');
    const batch = writeBatch(db);
    batch.update(doc(db, 'rooms', roomId, 'cartItems', item.itemId), {
      quantity: nextQty,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: (delta > 0 ? 'quantity_increased' : 'quantity_decreased') as ActivityAction,
      productName: item.productName,
      detail: `Qty: ${item.quantity} → ${nextQty}`,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCartItemPrice(
  user: User,
  roomId: string,
  item: CartItem,
  nextPrice: number
): Promise<void> {
  const path = `rooms/${roomId}/cartItems/${item.itemId}`;
  try {
    const activityId = generateId('act');
    const batch = writeBatch(db);
    batch.update(doc(db, 'rooms', roomId, 'cartItems', item.itemId), {
      price: nextPrice,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'price_updated' as ActivityAction,
      productName: item.productName,
      detail: `₹${item.price} → ₹${nextPrice}`,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeCartItem(
  user: User,
  roomId: string,
  item: CartItem
): Promise<void> {
  const path = `rooms/${roomId}/cartItems/${item.itemId}`;
  try {
    const activityId = generateId('act');
    const batch = writeBatch(db);
    batch.delete(doc(db, 'rooms', roomId, 'cartItems', item.itemId));
    batch.set(doc(db, 'rooms', roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'item_removed' as ActivityAction,
      productName: item.productName,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateDeliveryThreshold(
  user: User,
  room: Room,
  nextThreshold: number
): Promise<void> {
  const path = `rooms/${room.roomId}`;
  try {
    const activityId = generateId('act');
    const batch = writeBatch(db);
    batch.update(doc(db, 'rooms', room.roomId), {
      deliveryThreshold: nextThreshold,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'rooms', room.roomId, 'activities', activityId), {
      activityId,
      userId: user.userId,
      userName: clampString(user.name, 60),
      action: 'threshold_updated' as ActivityAction,
      detail: `₹${room.deliveryThreshold.toLocaleString('en-IN')} → ₹${nextThreshold.toLocaleString('en-IN')}`,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface RoomSubscriptionCallbacks {
  onRoomMeta: (meta: Omit<Room, 'members' | 'cartItems' | 'activities'> | null) => void;
  onMembers: (members: RoomMember[]) => void;
  onCartItems: (items: CartItem[]) => void;
  onActivities: (activities: ActivityRecord[]) => void;
  onError: (error: unknown) => void;
}

export function subscribeToRoom(
  roomId: string,
  callbacks: RoomSubscriptionCallbacks
): () => void {
  const unsubs: Unsubscribe[] = [];

  const roomPath = `rooms/${roomId}`;
  unsubs.push(
    onSnapshot(
      doc(db, 'rooms', roomId),
      (snap) => {
        if (!snap.exists()) {
          callbacks.onRoomMeta(null);
          return;
        }
        const d = snap.data();
        callbacks.onRoomMeta({
          roomId: String(d.roomId),
          roomName: String(d.roomName),
          roomCode: String(d.roomCode),
          createdBy: String(d.createdBy),
          createdByName: String(d.createdByName),
          createdAt: toIsoString(d.createdAt),
          deliveryThreshold: Number(d.deliveryThreshold),
        });
      },
      (err) => {
        callbacks.onError(err);
        handleFirestoreError(err, OperationType.GET, roomPath);
      }
    )
  );

  const membersPath = `rooms/${roomId}/members`;
  unsubs.push(
    onSnapshot(
      query(collection(db, 'rooms', roomId, 'members'), limit(50)),
      (snap) => {
        const list: RoomMember[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            userId: String(d.userId),
            name: String(d.name),
            role: d.role === 'admin' ? 'admin' : 'member',
            joinedAt: toIsoString(d.joinedAt),
          };
        });
        list.sort((a, b) => (a.role === b.role ? a.joinedAt.localeCompare(b.joinedAt) : a.role === 'admin' ? -1 : 1));
        callbacks.onMembers(list);
      },
      (err) => {
        callbacks.onError(err);
        handleFirestoreError(err, OperationType.LIST, membersPath);
      }
    )
  );

  const cartPath = `rooms/${roomId}/cartItems`;
  unsubs.push(
    onSnapshot(
      query(
        collection(db, 'rooms', roomId, 'cartItems'),
        orderBy('updatedAt', 'desc'),
        limit(100)
      ),
      (snap) => {
        const items: CartItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            itemId: String(d.itemId),
            productId: String(d.productId),
            productName: String(d.productName),
            category: d.category,
            unit: String(d.unit),
            price: Number(d.price),
            quantity: Number(d.quantity),
            addedByUserId: String(d.addedByUserId),
            addedBy: String(d.addedBy),
            updatedAt: toIsoString(d.updatedAt),
          };
        });
        callbacks.onCartItems(items);
      },
      (err) => {
        callbacks.onError(err);
        handleFirestoreError(err, OperationType.LIST, cartPath);
      }
    )
  );

  const activitiesPath = `rooms/${roomId}/activities`;
  unsubs.push(
    onSnapshot(
      query(
        collection(db, 'rooms', roomId, 'activities'),
        orderBy('timestamp', 'desc'),
        limit(60)
      ),
      (snap) => {
        const records: ActivityRecord[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            activityId: String(d.activityId),
            userId: String(d.userId),
            userName: String(d.userName),
            action: d.action as ActivityAction,
            productName: typeof d.productName === 'string' ? d.productName : undefined,
            detail: typeof d.detail === 'string' ? d.detail : undefined,
            timestamp: toIsoString(d.timestamp),
          };
        });
        callbacks.onActivities(records);
      },
      (err) => {
        callbacks.onError(err);
        handleFirestoreError(err, OperationType.LIST, activitiesPath);
      }
    )
  );

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}
