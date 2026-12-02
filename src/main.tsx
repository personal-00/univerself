import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { decodeWorld } from './engine/share';
import { useGame } from './store/gameStore';

// ?w=... で共有された世界線を、最初の描画より前に開く
const code = new URLSearchParams(window.location.search).get('w');
const shared = code ? decodeWorld(code) : null;
if (shared) useGame.getState().openShared(shared);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
