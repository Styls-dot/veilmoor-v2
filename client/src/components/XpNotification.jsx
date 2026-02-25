import React from 'react';

export default function XpNotification({ notifications }) {
  if (!notifications.length) return null;

  return (
    <div className="xp-notifications">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`xp-notification xp-notification--${n.type || 'default'}`}
        >
          {n.msg}
        </div>
      ))}
    </div>
  );
}
