import React, { useState } from 'react';
import SkillsPanel from './SkillsPanel.jsx';
import ActionPanel from './ActionPanel.jsx';
import CombatPanel from './CombatPanel.jsx';
import InventoryPanel from './InventoryPanel.jsx';
import XpNotification from './XpNotification.jsx';
import GuideModal from './GuideModal.jsx';

export default function GameView({ playerData, inventory, weapons, equipped, notifications, activityLog, username, onLogout, onActionChange }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('mining');

  return (
    <div className="game-wrapper">
      <header className="game-header">
        <h1 className="game-title-small">VEILMOOR</h1>
        <div className="header-right">
          {username && <span className="header-username">{username}</span>}
          <button className="btn-guide" onClick={() => setGuideOpen(true)}>Guide</button>
          <button className="btn-logout" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="game-grid">
        <SkillsPanel
          skills={playerData?.skills}
          gold={playerData?.gold}
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
        />

        <div className="center-panels">
          {selectedSkill === 'combat' ? (
            <CombatPanel
              currentAction={playerData?.currentAction}
              playerData={playerData}
              equipped={equipped}
              onActionChange={onActionChange}
            />
          ) : (
            <ActionPanel
              selectedSkill={selectedSkill}
              currentAction={playerData?.currentAction}
              skills={playerData?.skills}
              onActionChange={onActionChange}
            />
          )}
        </div>

        <InventoryPanel
          inventory={inventory}
          weapons={weapons}
          equipped={equipped}
          activityLog={activityLog}
          onRefresh={onActionChange}
        />
      </main>

      <XpNotification notifications={notifications} />

      {guideOpen && <GuideModal onClose={() => setGuideOpen(false)} />}
    </div>
  );
}
