import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, AlertCircle, Search, Loader2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { JoinedRoomRef, RoomCodeLookup, User } from '../types/cartshare';
import { formatDate, validateRoomCode } from '../utils/format';

interface JoinRoomViewProps {
  currentUser: User;
  joinedRooms: JoinedRoomRef[];
  onLookupRoom: (code: string) => Promise<RoomCodeLookup | null>;
  onJoinRoom: (roomCode: string) => Promise<{ error?: string }>;
  onOpenRoom: (roomId: string) => void;
  onBack: () => void;
}

export const JoinRoomView: React.FC<JoinRoomViewProps> = ({
  currentUser,
  joinedRooms,
  onLookupRoom,
  onJoinRoom,
  onOpenRoom,
  onBack,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [joining, setJoining] = useState(false);
  const [previewRoom, setPreviewRoom] = useState<RoomCodeLookup | null>(null);

  const normalized = codeInput.trim().toUpperCase();

  const handleFind = async () => {
    const formatErr = validateRoomCode(codeInput);
    if (formatErr) {
      setError(formatErr);
      setPreviewRoom(null);
      return;
    }
    setError(null);
    setLookingUp(true);
    try {
      const found = await onLookupRoom(normalized);
      if (!found) {
        setPreviewRoom(null);
        setError(`No room found with code "${normalized}". Check the code or create a new room.`);
      } else {
        setPreviewRoom(found);
      }
    } finally {
      setLookingUp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formatErr = validateRoomCode(codeInput);
    if (formatErr) {
      setError(formatErr);
      return;
    }
    setError(null);
    setJoining(true);
    try {
      const result = await onJoinRoom(normalized);
      if (result.error) {
        setError(result.error);
      }
    } finally {
      setJoining(false);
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Join an existing room
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Joining as <strong className="text-slate-900">{currentUser.name}</strong>. Enter a
            room code shared by your group.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="join-code"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Room Code
              </label>
              <div className="flex gap-2">
                <input
                  id="join-code"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toUpperCase());
                    if (error) setError(null);
                    if (previewRoom) setPreviewRoom(null);
                  }}
                  placeholder="e.g. CART8X2K"
                  className={`flex-1 px-4 py-2.5 text-base font-mono tracking-widest uppercase rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-violet-600/25 ${
                    error ? 'border-rose-400' : 'border-slate-300 focus:border-violet-600'
                  }`}
                />
                <button
                  type="button"
                  disabled={lookingUp}
                  onClick={handleFind}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                >
                  {lookingUp ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Verify
                </button>
              </div>
              {error && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {error}
                </p>
              )}
            </div>

            {previewRoom && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 animate-fade-in">
                <p className="text-xs text-violet-700 font-medium">Room found</p>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                  {previewRoom.roomName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Created by {previewRoom.createdByName} · {formatDate(previewRoom.createdAt)}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {joining ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Joining Room...
                </>
              ) : (
                <>
                  Join Shopping Room
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {joinedRooms.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Your synced rooms
              </p>
              <div className="space-y-2">
                {joinedRooms.map((ref) => (
                  <button
                    key={ref.roomId}
                    type="button"
                    onClick={() => onOpenRoom(ref.roomId)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {ref.roomName}
                      </p>
                      <p className="text-xs text-slate-500 capitalize">
                        Role: {ref.role}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-violet-700 shrink-0">
                      {ref.roomCode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
