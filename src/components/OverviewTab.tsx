import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Copy,
  Check,
  ArrowRight,
  ShoppingCart,
} from 'lucide-react';
import { PRODUCT_CATALOG, PRODUCT_CATEGORIES } from '../data/catalog';
import {
  CatalogProduct,
  DashboardTab,
  ProductCategory,
  Room,
} from '../types/cartshare';
import { formatCurrency, formatRelativeTime } from '../utils/format';
import { describeActivity } from '../utils/storage';
import { DeliveryTracker } from './DeliveryTracker';
import { ProductVisual } from './ProductVisual';

interface OverviewTabProps {
  room: Room;
  totalItems: number;
  cartTotal: number;
  isAdmin: boolean;
  onAddProduct: (product: CatalogProduct) => void;
  onUpdateThreshold: (nextThreshold: number) => void;
  onNavigateTab: (tab: DashboardTab) => void;
  onCopyCode: (code: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  room,
  totalItems,
  cartTotal,
  isAdmin,
  onAddProduct,
  onUpdateThreshold,
  onNavigateTab,
  onCopyCode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [copied, setCopied] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCT_CATALOG.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const productQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of room.cartItems) {
      map[item.productId] = (map[item.productId] || 0) + item.quantity;
    }
    return map;
  }, [room.cartItems]);

  const handleCopy = () => {
    onCopyCode(room.roomCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Participants</p>
          <p className="mt-2 text-2xl font-bold font-display tabular-nums text-slate-900">
            {room.members.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active in room</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Cart Items</p>
          <p className="mt-2 text-2xl font-bold font-display tabular-nums text-slate-900">
            {totalItems}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {room.cartItems.length} unique products
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Amount</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-violet-800">
            {formatCurrency(cartTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Updated live</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Room Code</p>
            <p className="mt-2 text-xl font-bold font-mono tracking-wider text-slate-900">
              {room.roomCode}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 hover:text-violet-900 w-fit cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied code
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy to share
              </>
            )}
          </button>
        </div>
      </div>

      {/* Delivery Threshold Tracker */}
      <DeliveryTracker
        currentTotal={cartTotal}
        threshold={room.deliveryThreshold}
        isAdmin={isAdmin}
        onUpdateThreshold={onUpdateThreshold}
      />

      {/* Shared Cart Preview & Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Shared Cart Preview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest items added by room members
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('cart')}
              className="inline-flex items-center gap-1 text-sm font-medium text-violet-700 hover:text-violet-900 cursor-pointer whitespace-nowrap"
            >
              Manage cart
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {room.cartItems.length === 0 ? (
            <div className="py-10 text-center">
              <ShoppingCart className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="mt-2.5 text-sm font-medium text-slate-700">
                Your shared cart is empty
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add products from the catalog below to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {room.cartItems.slice(0, 5).map((item) => (
                <div
                  key={item.itemId}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} × {formatCurrency(item.price)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      Added by {item.addedBy}
                    </p>
                  </div>
                  <p className="font-mono font-medium tabular-nums text-slate-900 shrink-0">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
              {room.cartItems.length > 5 && (
                <div className="pt-3 text-xs text-slate-500">
                  + {room.cartItems.length - 5} more items in shared cart
                </div>
              )}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live actions in this room
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('activity')}
              className="inline-flex items-center gap-1 text-sm font-medium text-violet-700 hover:text-violet-900 cursor-pointer whitespace-nowrap"
            >
              View all
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {room.activities.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {room.activities.slice(0, 5).map((activity) => (
                <div key={activity.activityId} className="py-3 text-sm">
                  <p className="text-slate-800 leading-snug">
                    <span className="font-semibold text-slate-900">
                      {activity.userName}
                    </span>{' '}
                    {describeActivity(activity)}.
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {formatRelativeTime(activity.timestamp)}
                    {activity.detail ? ` · ${activity.detail}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Product Catalog */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Product Catalog
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Search and add essentials directly to the shared cart.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search milk, rice, coffee..."
              aria-label="Search products"
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600"
            />
          </div>
        </div>

        {/* Interactive Category Filter Segmented Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PRODUCT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-violet-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              No products match "{searchQuery}"
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-3 text-sm font-medium text-violet-700 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => {
              const inCartQty = productQtyMap[product.id] || 0;
              return (
                <article
                  key={product.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <ProductVisual
                      product={product}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-xs text-slate-500">
                      {product.category}
                      <span className="mx-1" aria-hidden="true">·</span>
                      {product.unit}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                      <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                        {formatCurrency(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddProduct(product)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {inCartQty > 0 ? `Add (${inCartQty})` : 'Add'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
