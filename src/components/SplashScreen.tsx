import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getPlatformLogo } from '../lib/logoManager';

interface SplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
}

const SPLASH_CAR_IMAGE = '/assets/aistudio/9554758a-ef66-41aa-a149-6ffb98be438c_ef4739ad.png';

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 5000
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [carImgError, setCarImgError] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>(() => getPlatformLogo());
  const finishedRef = useRef(false);

  useEffect(() => {
    const handleLogoChange = (e: CustomEvent<string>) => {
      setLogoSrc(e.detail || getPlatformLogo());
    };
    window.addEventListener('washauto_logo_changed', handleLogoChange as EventListener);
    return () => window.removeEventListener('washauto_logo_changed', handleLogoChange as EventListener);
  }, []);

  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsFadingOut(true);
    setTimeout(() => {
      setIsDone(true);
      if (onFinish) onFinish();
    }, 500);
  }, [onFinish]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleFinish();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs, handleFinish]);

  if (isDone) return null;

  const customDurationStyle = durationMs !== 5000 ? { animationDuration: `${durationMs}ms` } : undefined;

  return (
    <div
      id="splash-screen"
      className={`fixed inset-0 z-[9999] flex flex-col justify-center items-center p-5 text-center select-none overflow-hidden transition-all duration-500 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at center, #111D35 0%, #0B0F19 78%)',
        color: '#F3F4F6'
      }}
    >
      {/* 1. CONTAINER DA LOGO */}
      <div className="logo-container max-w-[460px] w-full text-center mb-6 flex flex-col items-center justify-center px-4">
        <img
          src={logoSrc}
          alt="WashAuto OS Logo"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            if (target.src !== window.location.origin + '/logo.png') {
              target.src = '/logo.png';
            }
          }}
          className="w-full h-auto max-h-[155px] object-contain drop-shadow-[0_4px_20px_rgba(0,163,255,0.25)] transition-all duration-300"
        />
      </div>

      {/* 2. PISTA COM O CARRO ANIMADO + BARRA DE CARREGAMENTO */}
      <div className="w-full max-w-[320px] sm:max-w-[420px] flex flex-col items-center px-2">
        <div className="relative w-full h-14 sm:h-16 mb-1 pointer-events-none">
          <div
            className="animate-vigia-track absolute bottom-0 w-28 sm:w-32"
            style={customDurationStyle}
          >
            <div className="animate-vigia-step">
              {!carImgError && (
                <img
                  src={SPLASH_CAR_IMAGE}
                  alt="Carro esportivo em movimento"
                  loading="eager"
                  decoding="sync"
                  onError={() => setCarImgError(true)}
                  className="w-full h-auto object-contain drop-shadow-[0_6px_16px_rgba(239,68,68,0.4)]"
                />
              )}
            </div>
          </div>
        </div>

        <div
          className="loader-bar w-full h-[4px] rounded-full overflow-hidden relative"
          style={{ background: 'rgba(255, 255, 255, 0.1)' }}
        >
          <div
            className="loader-progress animate-splash-bar h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #00A3FF, #00FFCC)',
              boxShadow: '0 0 12px rgba(0, 163, 255, 0.85)',
              ...customDurationStyle
            }}
          />
        </div>
      </div>

      {/* Botão para pular apresentação */}
      <div className="mt-8">
        <button
          type="button"
          onClick={handleFinish}
          className="min-h-[40px] text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-800/80 px-5 py-2 rounded-lg transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Pular Apresentação
        </button>
      </div>
    </div>
  );
};

