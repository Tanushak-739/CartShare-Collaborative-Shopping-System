import React, { useMemo } from 'react';
import { Copy, LogOut } from 'lucide-react';
import { Room, User } from '../types/cartshare';
import { formatCurrency, formatDate, getAvatarTone, getInitials } from '../utils/format';

interface ParticipantsTabProps {
  room: Room;
  currentUser: User;
  onCopyCode: (code: string) => void;
  onLeaveRoomClick: () => void;
}

export const ParticipantsTab: React.FC<ParticipantsTabProps> = ({
  room,
  currentUser,
  onCopyCode,
  onLeaveRoomClick,
}) => {
  const memberStats = useMemo(() => {
    const stats: Record<string, { items: number; total: number }> = {};
    for (const item of room.cartItems) {
      if (!stats[item.addedByUserId]) {
        stats[item.addedByUserId] = { items: 0, total: 0 };
      }
      stats[item.addedByUserId].items += item.quantity;
      stats[item.addedByUserId].total += item.price * item.quantity;
    }
    return stats;
  }, [room.cartItems]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Room Participants ({room.members.length})
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Everyone with access to <strong className="text-slate-800">{room.roomName}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onCopyCode(room.roomCode)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-violet-800 bg-violet-50 hover:bg-violet-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-4 h-4" />
            Copy Code: <span className="font-mono">{room.roomCode}</span>
          </button>
          <button
            type="button"
            onClick={onLeaveRoomClick}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            Leave Room
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {room.members.map((member) => {
          const stat = memberStats[member.userId] || { items: 0, total: 0 };
          const isCurrent = member.userId === currentUser.userId;
          return (
            <div
              key={member.userId}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${getAvatarTone(
                    member.userId
                  )}`}
                >
                  {getInitials(member.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-slate-900 truncate">
                      {member.name}
                    </p>
                    {isCurrent && (
                      <span className="text-xs text-slate-500">(You)</span>
                    )}
                    {member.role === 'admin' && (
                      <span className="text-xs font-semibold text-violet-700">
                        · Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Joined {formatDate(member.joinedAt)}
                    {isCurrent ? ` · ${currentUser.email}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 sm:text-right pl-15 sm:pl-0">
                <div>
                  <p className="text-xs text-slate-500">Items added</p>
                  <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                    {stat.items}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Item subtotal</p>
                  <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                    {formatCurrency(stat.total)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-500">
        For privacy, other participants’ email addresses are hidden from the shared room directory.
      </p>
    </div>
  );
};
