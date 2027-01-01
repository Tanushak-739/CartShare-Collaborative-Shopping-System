import React, { useState } from 'react';
import { Truck, CheckCircle2, Pencil, Check, X } from 'lucide-react';
import { formatCurrency, validatePrice } from '../utils/format';

interface DeliveryTrackerProps {
  currentTotal: number;
  threshold: number;
  isAdmin: boolean;
  onUpdateThreshold: (nextThreshold: number) => void;
}

export const DeliveryTracker: React.FC<DeliveryTrackerProps> = ({
  currentTotal,
  threshold,
  isAdmin,
  onUpdateThreshold,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(threshold));
  const [error, setError] = useState<string | null>(null);

  const safeThreshold = Math.max(1, threshold);
  const remaining = Math.max(0, safeThreshold - currentTotal);
  const progress = Math.min(100, Math.round((currentTotal / safeThreshold) * 100));
  const unlocked = currentTotal >= safeThreshold;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(draft);
    const err = validatePrice(parsed);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onUpdateThreshold(Math.round(parsed));
    setEditing(false);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              unlocked
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-violet-50 text-violet-700'
            }`}
          >
            {unlocked ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Truck className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Free Delivery Progress
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {unlocked ? (
                <span className="text-emerald-700 font-medium">
                  Threshold reached. Your group qualifies for free delivery.
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="font-semibold font-mono tabular-nums text-slate-900">
                    {formatCurrency(remaining)}
                  </span>{' '}
                  more to unlock free delivery.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!editing ? (
            <div className="text-right">
              <p className="text-xs text-slate-500">Target amount</p>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {formatCurrency(safeThreshold)}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(String(threshold));
                      setError(null);
                      setEditing(true);
                    }}
                    className="p-1 text-slate-400 hover:text-violet-700 rounded transition-colors cursor-pointer"
                    title="Edit free delivery target"
                    aria-label="Edit free delivery target"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex items-center gap-2">
              <div>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  step="1"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-label="New free delivery threshold"
                  className="w-28 px-2.5 py-1.5 text-sm font-mono tabular-nums border border-violet-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600/20"
                />
                {error && <p className="text-[11px] text-rose-600 mt-1">{error}</p>}
              </div>
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-violet-700 text-white hover:bg-violet-800 cursor-pointer"
                aria-label="Save target"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError(null);
                }}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="Cancel target edit"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-5">
        <div
          className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Free delivery threshold progress"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              unlocked
                ? 'bg-emerald-600'
                : 'bg-gradient-to-r from-violet-700 to-blue-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-mono tabular-nums">
          <span>Cart total: {formatCurrency(currentTotal)}</span>
          <span>
            {progress}% · Remaining: {formatCurrency(remaining)}
          </span>
        </div>
      </div>
    </section>
  );
};
