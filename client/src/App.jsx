import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { useGameLoop } from './hooks/useGameLoop.js';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import GameView from './components/GameView.jsx';

export default function App() {
  const { token, username, login, register, logout, isAuthenticated } = useAuth();
  const [screen, setScreen] = useState('login'); // 'login' | 'register'
  const [authError, setAuthError] = useState('');

  const { playerData, inventory, weapons, equipped, notifications, activityLog, error: gameError, refresh } = useGameLoop(isAuthenticated);

  async function handleLogin(user, pass) {
    await login(user, pass);
    setScreen('login');
  }

  async function handleRegister(user, pass) {
    await register(user, pass);
  }

  if (!isAuthenticated) {
    if (screen === 'register') {
      return (
        <Register
          onRegister={handleRegister}
          onSwitchToLogin={() => setScreen('login')}
        />
      );
    }
    return (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setScreen('register')}
      />
    );
  }

  return (
    <GameView
      playerData={playerData}
      inventory={inventory}
      weapons={weapons}
      equipped={equipped}
      notifications={notifications}
      activityLog={activityLog}
      username={username}
      onLogout={logout}
      onActionChange={refresh}
    />
  );
}
