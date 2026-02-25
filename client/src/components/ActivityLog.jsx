import React from 'react';

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 5)  return 'now';
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

export default function ActivityLog({ entries }) {
  return (
    <div className="activity-log">
      <div className="activity-log-header">Activity</div>
      <div className="activity-log-list">
        {(!entries || entries.length === 0) ? (
          <span className="activity-log-empty">No activity yet.</span>
        ) : (
          entries.map(e => (
            <div key={e.id} className={`activity-entry activity-entry--${e.type}`}>
              <span className="activity-msg">{e.msg}</span>
              <span className="activity-time">{timeAgo(e.ts)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
