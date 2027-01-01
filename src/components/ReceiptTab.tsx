import React, { useMemo, useState } from 'react';
import { Printer, RefreshCw } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Room } from '../types/cartshare';
import { formatCurrency, formatDateTime } from '../utils/format';

interface ReceiptTabProps {
  room: Room;
  cartTotal: number;
  totalItems: number;
  onReceiptGenerated: () => void;
}

export const ReceiptTab: React.FC<ReceiptTabProps> = ({
  room,
  cartTotal,
  totalItems,
  onReceiptGenerated,
}) => {
  const [generatedAt, setGeneratedAt] = useState<string>(() => new Date().toISOString());

  const contributions = useMemo(() => {
    const map: Record<string, { name: string; total: number; items: number }> = {};
    for (const member of room.members) {
      map[member.userId] = { name: member.name, total: 0, items: 0 };
    }
    for (const item of room.cartItems) {
      if (!map[item.addedByUserId]) {
        map[item.addedByUserId] = { name: item.addedBy, total: 0, items: 0 };
      }
      map[item.addedByUserId].total += item.price * item.quantity;
      map[item.addedByUserId].items += item.quantity;
    }
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [room.members, room.cartItems]);

  const unlocked = cartTotal >= room.deliveryThreshold;
  const remaining = Math.max(0, room.deliveryThreshold - cartTotal);

  const handleGenerate = () => {
    setGeneratedAt(new Date().toISOString());
    onReceiptGenerated();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Screen-only toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Printable Group Receipt
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Formatted for A4 paper. Navigation bars and dashboard controls are automatically hidden when printing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Receipt
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>
      </div>

      {/* A4 Receipt Document */}
      <article className="print-surface mx-auto max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm text-slate-900">
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-200">
          <div>
            <BrandLogo size="lg" />
            <p className="mt-2 text-xs text-slate-500">
              Collaborative Group Shopping Receipt
            </p>
          </div>
          <div className="sm:text-right text-sm">
            <p className="font-semibold text-slate-900">{room.roomName}</p>
            <p className="font-mono text-xs text-slate-600 mt-0.5">
              Room Code: {room.roomCode}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              Generated: {formatDateTime(generatedAt)}
            </p>
          </div>
        </div>

        {/* Participants */}
        <div className="py-5 border-b border-slate-200 print-break-avoid">
          <p className="text-xs font-semibold text-slate-500 mb-2">
            Participants ({room.members.length})
          </p>
          <p className="text-sm text-slate-800">
            {room.members
              .map((m) => (m.role === 'admin' ? `${m.name} (Admin)` : m.name))
              .join(', ')}
          </p>
        </div>

        {/* Itemized Table */}
        <div className="py-6 border-b border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Itemized Cart ({totalItems} units)
          </p>
          {room.cartItems.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No items have been added to this cart yet.
            </p>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-300 text-xs font-semibold text-slate-600">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 px-2">Added By</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Unit Price</th>
                  <th className="py-2 pl-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {room.cartItems.map((item) => (
                  <tr key={item.itemId}>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium text-slate-900">{item.productName}</span>
                      <span className="text-xs text-slate-500 ml-1.5">({item.unit})</span>
                    </td>
                    <td className="py-2.5 px-2 text-slate-700">{item.addedBy}</td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono font-medium tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Participant Contributions */}
        <div className="py-6 border-b border-slate-200 print-break-avoid">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Individual Participant Contributions (Items Added)
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {contributions.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-100 text-sm"
              >
                <span className="text-slate-700">
                  {entry.name}{' '}
                  <span className="text-xs text-slate-500">
                    ({entry.items} unit{entry.items === 1 ? '' : 's'})
                  </span>
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatCurrency(entry.total)}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500">
            Note: Participant totals reflect the value of items each member added to the cart,
            not necessarily the final payment settlement.
          </p>
        </div>

        {/* Totals & Delivery Status */}
        <div className="pt-6 space-y-2.5 print-break-avoid">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Free Delivery Threshold</span>
            <span className="font-mono tabular-nums">
              {formatCurrency(room.deliveryThreshold)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Delivery Status</span>
            <span
              className={`font-medium ${
                unlocked ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {unlocked
                ? 'Eligible for Free Delivery'
                : `${formatCurrency(remaining)} remaining for free delivery`}
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-300 text-lg font-bold text-slate-900">
            <span>Total Shopping Amount</span>
            <span className="font-mono tabular-nums text-violet-800">
              {formatCurrency(cartTotal)}
            </span>
          </div>
        </div>

        <p className="mt-8 text-center text-[11px] text-slate-400">
          Generated by CartShare · Collaborative Real-Time Shopping Cart Management System
        </p>
      </article>
    </div>
  );
};
