import React, { useMemo } from 'react';
import { Info } from 'lucide-react';
import { Room } from '../types/cartshare';
import { formatCurrency, getAvatarTone, getInitials } from '../utils/format';

interface ExpensesTabProps {
  room: Room;
  cartTotal: number;
}

interface ContributionEntry {
  userId: string;
  userName: string;
  role: 'admin' | 'member' | 'former';
  itemCount: number;
  subtotal: number;
  products: Array<{ name: string; qty: number; subtotal: number }>;
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({ room, cartTotal }) => {
  const contributions = useMemo<ContributionEntry[]>(() => {
    const map = new Map<string, ContributionEntry>();

    for (const member of room.members) {
      map.set(member.userId, {
        userId: member.userId,
        userName: member.name,
        role: member.role,
        itemCount: 0,
        subtotal: 0,
        products: [],
      });
    }

    // Sum each cart line item once under its exact addedByUserId (prevents double-counting).
    for (const item of room.cartItems) {
      let entry = map.get(item.addedByUserId);
      if (!entry) {
        entry = {
          userId: item.addedByUserId,
          userName: item.addedBy,
          role: 'former',
          itemCount: 0,
          subtotal: 0,
          products: [],
        };
        map.set(item.addedByUserId, entry);
      }
      const lineSubtotal = item.price * item.quantity;
      entry.itemCount += item.quantity;
      entry.subtotal += lineSubtotal;
      entry.products.push({
        name: item.productName,
        qty: item.quantity,
        subtotal: lineSubtotal,
      });
    }

    return Array.from(map.values()).sort((a, b) => b.subtotal - a.subtotal);
  }, [room.members, room.cartItems]);

  const reconciledSum = contributions.reduce((sum, c) => sum + c.subtotal, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Expense Sharing Summary
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Breakdown of cart item values added by each participant, counted once with zero overlap.
        </p>
      </div>

      {/* Clear Disclaimer */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <p>
          These figures represent the value of items added by each user to the shared cart, not
          necessarily the final payment settlement. Shared items like oil or rice can be settled
          separately among participants.
        </p>
      </div>

      {/* Overall Summary Strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Group Cart Total</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-violet-800">
            {formatCurrency(cartTotal)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Sum of Contributions</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatCurrency(reconciledSum)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Equal Split Reference</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatCurrency(room.members.length > 0 ? cartTotal / room.members.length : 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Per person ({room.members.length} members)
          </p>
        </div>
      </div>

      {/* Per-Member Contribution Cards */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {contributions.map((entry) => {
          const sharePercent =
            cartTotal > 0 ? Math.round((entry.subtotal / cartTotal) * 100) : 0;
          return (
            <div key={entry.userId} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${getAvatarTone(
                      entry.userId
                    )}`}
                  >
                    {getInitials(entry.userName)}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {entry.userName}
                      {entry.role === 'admin' && (
                        <span className="ml-2 text-xs font-medium text-violet-700">
                          Admin
                        </span>
                      )}
                      {entry.role === 'former' && (
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          Former member
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {entry.itemCount} unit{entry.itemCount === 1 ? '' : 's'} · {sharePercent}% of group cart
                    </p>
                  </div>
                </div>

                <p className="text-lg font-bold font-mono tabular-nums text-slate-900">
                  {formatCurrency(entry.subtotal)}
                </p>
              </div>

              {/* Share Progress Bar */}
              <div className="mt-3.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-700 to-blue-600 transition-all duration-300"
                  style={{ width: `${sharePercent}%` }}
                />
              </div>

              {entry.products.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  {entry.products.map((prod, idx) => (
                    <span key={`${entry.userId}-${prod.name}-${idx}`} className="tabular-nums">
                      {prod.name} ×{prod.qty} ({formatCurrency(prod.subtotal)})
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
