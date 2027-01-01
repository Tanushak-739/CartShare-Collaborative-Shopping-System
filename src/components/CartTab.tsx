import React, { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ShoppingCart,
  ReceiptText,
} from 'lucide-react';
import { CartItem, DashboardTab, Room, User } from '../types/cartshare';
import { formatCurrency, validatePrice } from '../utils/format';

interface CartTabProps {
  room: Room;
  currentUser: User;
  isAdmin: boolean;
  cartTotal: number;
  totalItems: number;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onUpdatePrice: (itemId: string, nextPrice: number) => void;
  onRemoveItem: (itemId: string) => void;
  onNavigateTab: (tab: DashboardTab) => void;
}

export const CartTab: React.FC<CartTabProps> = ({
  room,
  currentUser,
  isAdmin,
  cartTotal,
  totalItems,
  onUpdateQuantity,
  onUpdatePrice,
  onRemoveItem,
  onNavigateTab,
}) => {
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [priceError, setPriceError] = useState<string | null>(null);

  const startPriceEdit = (item: CartItem) => {
    setEditingPriceId(item.itemId);
    setPriceDraft(String(item.price));
    setPriceError(null);
  };

  const commitPriceEdit = (itemId: string) => {
    const parsed = Number(priceDraft);
    const err = validatePrice(parsed);
    if (err) {
      setPriceError(err);
      return;
    }
    setPriceError(null);
    onUpdatePrice(itemId, Math.round(parsed));
    setEditingPriceId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Shared Shopping Cart
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {totalItems} total units across {room.cartItems.length} line items · Synced in real time across devices.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('overview')}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Add More Items
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('receipt')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <ReceiptText className="w-4 h-4" />
            Generate Receipt
          </button>
        </div>
      </div>

      {room.cartItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No items in this shared cart yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Browse the product catalog to add groceries like Milk, Rice, Bread, or Coffee.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('overview')}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">Added By</th>
                  <th className="py-3.5 px-4 text-right">Unit Price</th>
                  <th className="py-3.5 px-4 text-center">Quantity</th>
                  <th className="py-3.5 px-4 text-right">Subtotal</th>
                  <th className="py-3.5 px-5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {room.cartItems.map((item) => {
                  const canEditPrice = isAdmin || item.addedByUserId === currentUser.userId;
                  const isEditingThis = editingPriceId === item.itemId;
                  return (
                    <tr
                      key={item.itemId}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <p className="font-semibold text-slate-900">{item.productName}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.category} · {item.unit}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                        {item.addedBy}
                        {item.addedByUserId === currentUser.userId && (
                          <span className="ml-1 text-xs text-slate-400">(You)</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        {isEditingThis ? (
                          <div className="inline-flex flex-col items-end">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1}
                                max={100000}
                                value={priceDraft}
                                onChange={(e) => {
                                  setPriceDraft(e.target.value);
                                  if (priceError) setPriceError(null);
                                }}
                                aria-label={`Edit price for ${item.productName}`}
                                className="w-20 px-2 py-1 text-right text-sm font-mono tabular-nums border border-violet-400 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-600/20"
                              />
                              <button
                                type="button"
                                onClick={() => commitPriceEdit(item.itemId)}
                                className="p-1 rounded bg-violet-700 text-white hover:bg-violet-800 cursor-pointer"
                                aria-label="Save price"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPriceId(null);
                                  setPriceError(null);
                                }}
                                className="p-1 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
                                aria-label="Cancel price edit"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {priceError && (
                              <span className="text-[11px] text-rose-600 mt-1">
                                {priceError}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-800">
                            <span>{formatCurrency(item.price)}</span>
                            {canEditPrice && (
                              <button
                                type="button"
                                onClick={() => startPriceEdit(item)}
                                className="p-1 text-slate-400 hover:text-violet-700 rounded transition-colors cursor-pointer"
                                title="Edit unit price"
                                aria-label={`Edit unit price for ${item.productName}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.itemId, -1)}
                            disabled={item.quantity <= 1}
                            className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed rounded-l-lg transition-colors cursor-pointer"
                            aria-label={`Decrease quantity of ${item.productName}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-9 text-center font-mono text-sm font-medium tabular-nums text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.itemId, 1)}
                            disabled={item.quantity >= 99}
                            className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed rounded-r-lg transition-colors cursor-pointer"
                            aria-label={`Increase quantity of ${item.productName}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {formatCurrency(item.price * item.quantity)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.itemId)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title={`Remove ${item.productName}`}
                          aria-label={`Remove ${item.productName} from cart`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50/70">
                  <td colSpan={4} className="py-4 px-5 text-right text-sm font-medium text-slate-600">
                    Grand Total ({totalItems} items)
                  </td>
                  <td className="py-4 px-4 text-right text-lg font-bold font-mono tabular-nums text-violet-800 whitespace-nowrap">
                    {formatCurrency(cartTotal)}
                  </td>
                  <td className="py-4 px-5" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
