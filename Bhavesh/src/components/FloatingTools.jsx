import { useCallback, useEffect, useRef, useState } from 'react';
import './FloatingTools.css';

// Floating GAME / AI launchers.
//
// The buttons are always rendered — including on mobile — and never unmount
// while a tool loads. The tool components are code-split and loaded on first
// click; if that chunk fails (for example a stale page after a new deploy),
// the button stays put and the next click retries instead of the tool
// silently disappearing.
const LOADERS = {
  arcade: () => import('./ArcadeGame'),
  ai: () => import('./BhaveshAI'),
};

export default function FloatingTools() {
  const [components, setComponents] = useState({ arcade: null, ai: null });
  const [openTool, setOpenTool] = useState({ arcade: false, ai: false });
  const [loading, setLoading] = useState({ arcade: false, ai: false });
  const loadingRef = useRef({ arcade: false, ai: false });

  const open = useCallback(
    (tool) => {
      setOpenTool((current) => ({ ...current, [tool]: true }));
      if (components[tool] || loadingRef.current[tool]) return;
      loadingRef.current[tool] = true;
      setLoading((current) => ({ ...current, [tool]: true }));
      LOADERS[tool]()
        .then((mod) => {
          setComponents((current) => ({ ...current, [tool]: mod.default }));
        })
        .catch(() => {
          // Keep the button visible; closing the pending state lets the
          // visitor simply tap again to retry the download.
          setOpenTool((current) => ({ ...current, [tool]: false }));
        })
        .finally(() => {
          loadingRef.current[tool] = false;
          setLoading((current) => ({ ...current, [tool]: false }));
        });
    },
    [components]
  );

  const toggle = useCallback(
    (tool) => {
      if (openTool[tool] && components[tool]) {
        setOpenTool((current) => ({ ...current, [tool]: false }));
      } else {
        open(tool);
      }
    },
    [open, openTool, components]
  );

  const close = useCallback((tool) => {
    setOpenTool((current) => ({ ...current, [tool]: false }));
  }, []);

  useEffect(() => {
    const openAI = () => open('ai');
    const openArcade = () => open('arcade');
    window.addEventListener('open-bhavesh-ai', openAI);
    window.addEventListener('open-bhavesh-arcade', openArcade);
    return () => {
      window.removeEventListener('open-bhavesh-ai', openAI);
      window.removeEventListener('open-bhavesh-arcade', openArcade);
    };
  }, [open]);

  const ArcadeGame = components.arcade;
  const BhaveshAI = components.ai;

  return (
    <>
      <div className="floating-tool floating-tool-arcade">
        <button
          className="floating-tool-btn"
          type="button"
          onClick={() => toggle('arcade')}
          aria-label="Play Bug Breaker game"
          aria-busy={loading.arcade}
        >
          <span className="floating-tool-icon">{loading.arcade ? '…' : 'GAME'}</span>
          <span className="floating-tool-badge">ARCADE</span>
        </button>
      </div>

      <div className="floating-tool floating-tool-ai">
        <button
          className="floating-tool-btn"
          type="button"
          onClick={() => toggle('ai')}
          aria-label="Chat with Bhavesh AI"
          aria-busy={loading.ai}
        >
          <span className="floating-tool-icon">{loading.ai ? '…' : 'AI'}</span>
          <span className="floating-tool-pulse" />
        </button>
      </div>

      {ArcadeGame && (
        <ArcadeGame open={openTool.arcade} onClose={() => close('arcade')} />
      )}
      {BhaveshAI && <BhaveshAI open={openTool.ai} onClose={() => close('ai')} />}
    </>
  );
}
