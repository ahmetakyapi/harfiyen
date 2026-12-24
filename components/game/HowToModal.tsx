'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { readFlag, writeFlag } from '@/lib/storage';
import { TypeScene } from '@/components/howto/Scenes';
import { KineticTitle } from '@/components/motion/KineticTitle';

const SEEN_KEY = 'harfiyen:howto-seen';

export function HowToModal({ forceOpen = false, onClose }: {
  /** Oyun ekranındaki "?" düğmesi bunu elle açar — modal bir kez kapatıldıktan
   *  sonra localStorage yüzünden bir daha hiç görünmüyordu. */
  forceOpen?: boolean;
  onClose?: () => void;
} = {}) {
  const [open, setOpen] = useState(forceOpen);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (forceOpen) return;
    // localStorage'a DOKUNMAK bile site verisi engellenmiş tarayıcılarda
    // istisna atar; korumasız çağrı /play'i daha oyun başlamadan çökertiyordu.
    if (!readFlag(SEEN_KEY)) setOpen(true);
  }, [forceOpen]);

  const close = useCallback((): void => {
    writeFlag(SEEN_KEY);
    setOpen(false);
    onClose?.();
  }, [onClose]);

  // Escape ile kapanma + odak tuzağı: modal'ın karşılaması gereken asgari
  // klavye/ekran okuyucu sözleşmesi.
  useFocusTrap(panelRef, open);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!open) return null;
  return (
    // Oyun ortasında "?" ile açılınca karşılama dili yersiz: oyuncu zaten
    // oynuyor, kuralları hatırlamak istiyor.
    <div role="dialog" aria-modal="true" aria-label={forceOpen ? 'Nasıl oynanır' : "Harfiyen'e hoş geldin"}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--overlay)] p-4 backdrop-blur-sm">
      <div ref={panelRef} className="my-auto w-full max-w-md overflow-hidden rounded-[1.4rem] border border-[var(--line)] bg-[var(--paper-raised)] shadow-2xl">
        <div className="howto-scene grid-paper flex h-44 items-center justify-center border-b border-[var(--line)] bg-[var(--wash)]">
          <TypeScene size="clamp(2.2rem, 11vw, 3rem)" />
        </div>
        <div className="p-6">
          <KineticTitle as="p" text={forceOpen ? 'Nasıl Oynanır?' : "Harfiyen'e Hoş Geldin"}
            className="font-display text-3xl leading-tight tracking-tight" />
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[var(--ink-soft)] marker:text-[var(--accent)]">
            <li>Doğru biten kelime yeşile döner, yanlış kelime kendiliğinden boşalır.</li>
            <li>Aynı kareye ikinci kez dokunursan yön değişir.</li>
            <li>Harf Aç, sürene 15 saniye ekler.</li>
          </ul>
          <div className="mt-6 flex gap-2">
            <button type="button" onClick={close} ref={closeRef} className="btn btn-primary flex-1">
              {forceOpen ? 'Oyuna Dön' : 'Anladım'}
            </button>
            <Link href="/how-to-play" className="btn btn-secondary" onClick={close}>Ayrıntılar</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
