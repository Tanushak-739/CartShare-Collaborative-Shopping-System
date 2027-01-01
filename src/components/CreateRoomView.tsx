import React, { useState } from 'react';
import { ArrowLeft, Copy, Check, RefreshCw, ArrowRight, Loader2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Room, User } from '../types/cartshare';
import { formatDate, generateRoomCode, validateRoomName } from '../utils/format';

interface CreateRoomViewProps {
  currentUser: User;
  existingCodes: string[];
  onCreateRoom: (
    roomName: string,
    roomCode: string,
    withStarterItems: boolean
  ) => Promise<Room | null>;
  onEnterRoom: (roomId: string) => void;
  onBack: () => void;
  onCopy: (text: string, label?: string) => void;
}

export const CreateRoomView: React.FC<CreateRoomViewProps> = ({
  currentUser,
  existingCodes,
  onCreateRoom,
  onEnterRoom,
  onBack,
  onCopy,
}) => {
  const [roomName, setRoomName] = useState('');
  const [roomCode, setRoomCode] = useState(() => generateRoomCode(existingCodes));
  const [withStarterItems, setWithStarterItems] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRoom, setCreatedRoom] = useState<Room | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRegenerate = () => {
    setRoomCode(generateRoomCode([...existingCodes, roomCode]));
  };

  const handleCopyCode = (code: string) => {
    onCopy(code, `Room code ${code} copied`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateRoomName(roomName);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const room = await onCreateRoom(roomName.trim(), roomCode, withStarterItems);
      if (room) {
        setCreatedRoom(room);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm animate-fade-in">
          {!createdRoom ? (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create a shopping room
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Anyone signed in with your room code can join from any device and collaborate
                on this cart in real time.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="room-name"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Room Name
                  </label>
                  <input
                    id="room-name"
                    type="text"
                    value={roomName}
                    onChange={(e) => {
                      setRoomName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Flat 4B Weekend Grocery Run"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600/25 ${
                      error ? 'border-rose-400' : 'border-slate-300 focus:border-violet-600'
                    }`}
                  />
                  {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium text-slate-700">
                      Shareable Room Code
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:text-violet-900 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-lg font-semibold tracking-widest text-violet-800">
                      {roomCode}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(roomCode)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-sm text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={withStarterItems}
                    onChange={(e) => setWithStarterItems(e.target.checked)}
                    className="mt-1 rounded border-slate-300 text-violet-700 focus:ring-violet-600"
                  />
                  <span>
                    Pre-fill 5 starter grocery items (Milk, Rice, Bread, Apples, Coffee) so you
                    can test totals and receipts right away
                  </span>
                </label>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span>Creator: {currentUser.name} (Admin)</span>
                  <span>{formatDate(new Date().toISOString())}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Room...
                    </>
                  ) : (
                    <>
                      Create Shopping Room
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                Room created
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Share this code so friends or roommates can join{' '}
                <strong className="text-slate-900">{createdRoom.roomName}</strong> from any
                device.
              </p>

              <div className="mt-6 p-4 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-xs text-slate-500 mb-1">Room Code</p>
                <p className="font-mono text-3xl font-bold tracking-[0.18em] text-violet-800">
                  {createdRoom.roomCode}
                </p>
                <div className="mt-3 flex items-center justify-center gap-4 text-xs text-slate-500">
                  <span>Admin: {createdRoom.createdByName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Created {formatDate(createdRoom.createdAt)}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyCode(createdRoom.roomCode)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? 'Code Copied' : 'Copy Code'}
                </button>
                <button
                  type="button"
                  onClick={() => onEnterRoom(createdRoom.roomId)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors cursor-pointer"
                >
                  Open Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
