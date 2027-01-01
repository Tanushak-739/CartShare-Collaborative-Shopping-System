export function formatCurrency(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return formatDate(isoString);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_STYLES = [
  'bg-violet-100 text-violet-800',
  'bg-blue-100 text-blue-800',
  'bg-indigo-100 text-indigo-800',
  'bg-emerald-100 text-emerald-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
];

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_STYLES[Math.abs(hash) % AVATAR_STYLES.length];
}

export function generateRoomCode(existingCodes: string[]): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existingCodes.map((c) => c.toUpperCase()));
  for (let attempt = 0; attempt < 50; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `CART${suffix}`;
    if (!taken.has(candidate)) {
      return candidate;
    }
  }
  return `CART${Date.now().toString().slice(-4)}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter your full name.';
  if (trimmed.length < 2) return 'Name must be at least 2 characters.';
  if (trimmed.length > 60) return 'Name must be 60 characters or fewer.';
  return null;
}

export function validateRoomName(roomName: string): string | null {
  const trimmed = roomName.trim();
  if (!trimmed) return 'Please enter a room name.';
  if (trimmed.length < 3) return 'Room name must be at least 3 characters.';
  if (trimmed.length > 60) return 'Room name must be 60 characters or fewer.';
  return null;
}

export function validateRoomCode(code: string): string | null {
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return 'Please enter a room code.';
  if (!/^[A-Z0-9]{4,12}$/.test(trimmed)) {
    return 'Room codes contain 4–12 letters and numbers only.';
  }
  return null;
}

export function validatePrice(price: number): string | null {
  if (!Number.isFinite(price) || Number.isNaN(price)) return 'Enter a valid price.';
  if (price <= 0) return 'Price must be greater than ₹0.';
  if (price > 100000) return 'Price cannot exceed ₹1,00,000.';
  return null;
}

export function validateQuantity(qty: number): string | null {
  if (!Number.isInteger(qty)) return 'Quantity must be a whole number.';
  if (qty < 1) return 'Quantity must be at least 1.';
  if (qty > 99) return 'Maximum quantity per item is 99.';
  return null;
}
