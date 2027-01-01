import React, { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import { Room } from '../types/cartshare';
import { formatDateTime, getAvatarTone, getInitials } from '../utils/format';
import { describeActivity } from '../utils/storage';

interface ActivityTabProps {
  room: Room;
}

export const ActivityTab: React.FC<ActivityTabProps> = ({ room }) => {
  const [selectedUser, setSelectedUser] = useState<string>('all');

  const uniqueActors = useMemo(() => {
    const names = new Set<string>();
    for (const act of room.activities) {
      names.add(act.userName);
    }
    return Array.from(names).sort();
  }, [room.activities]);

  const filteredActivities = useMemo(() => {
    if (selectedUser === 'all') return room.activities;
    return room.activities.filter((act) => act.userName === selectedUser);
  }, [room.activities, selectedUser]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Activity Log
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Chronological feed of every room join, item addition, quantity change, and removal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="activity-filter" className="text-xs font-medium text-slate-600">
            Filter by member
          </label>
          <select
            id="activity-filter"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600"
          >
            <option value="all">All members</option>
            {uniqueActors.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredActivities.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Clock className="w-9 h-9 text-slate-300 mx-auto" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            No activities found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Updates will appear here automatically as participants modify the shared cart.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {filteredActivities.map((activity) => (
            <div
              key={activity.activityId}
              className="p-4 sm:px-6 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarTone(
                    activity.userId
                  )}`}
                >
                  {getInitials(activity.userName)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-slate-800 leading-snug">
                    <span className="font-semibold text-slate-900">
                      {activity.userName}
                    </span>{' '}
                    {describeActivity(activity)}.
                  </p>
                  {activity.detail && (
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      {activity.detail}
                    </p>
                  )}
                </div>
              </div>

              <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
                {formatDateTime(activity.timestamp)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
