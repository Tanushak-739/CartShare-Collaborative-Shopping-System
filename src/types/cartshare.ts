export interface User {
  userId: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface RoomMember {
  userId: string;
  name: string;
  email?: string;
  role: 'admin' | 'member';
  joinedAt: string;
}

export interface JoinedRoomRef {
  roomId: string;
  roomCode: string;
  roomName: string;
  role: 'admin' | 'member';
  joinedAt: string;
}

export interface RoomCodeLookup {
  roomCode: string;
  roomId: string;
  roomName: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export type ProductCategory =
  | 'Dairy & Eggs'
  | 'Bakery & Snacks'
  | 'Staples & Grains'
  | 'Fresh Produce'
  | 'Beverages'
  | 'Household';

export interface CatalogProduct {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  unit: string;
  image?: string;
  illustrationKey?: 'eggs' | 'sugar' | 'oil' | 'biscuits' | 'soap';
  description: string;
}

export interface CartItem {
  itemId: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  unit: string;
  price: number;
  quantity: number;
  addedByUserId: string;
  addedBy: string;
  updatedAt: string;
}

export type ActivityAction =
  | 'room_created'
  | 'member_joined'
  | 'member_left'
  | 'item_added'
  | 'item_removed'
  | 'quantity_increased'
  | 'quantity_decreased'
  | 'price_updated'
  | 'threshold_updated';

export interface ActivityRecord {
  activityId: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  productName?: string;
  detail?: string;
  timestamp: string;
}

export interface Room {
  roomId: string;
  roomName: string;
  roomCode: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  deliveryThreshold: number;
  members: RoomMember[];
  cartItems: CartItem[];
  activities: ActivityRecord[];
}

export interface CartShareDatabase {
  users: Record<string, User>;
  rooms: Record<string, Room>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type AppView = 'landing' | 'create-room' | 'join-room' | 'dashboard';

export type DashboardTab =
  | 'overview'
  | 'cart'
  | 'participants'
  | 'activity'
  | 'expenses'
  | 'receipt';
