'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { KineticTitle } from '@/components/motion/KineticTitle';

// Sayfalar force-dynamic ve her istekte Neon'a gidiyor; veritabanı uyanırken
// ya da env eksikken atılan hata eskiden Next'in çıplak İngilizce ekranına
// düşüyordu. Burada oyuncuya en azından bir çıkış ve yeniden deneme sunuluyor.
export default function ErrorBoundary({ error, reset }: {
  error: Error & { digest?: string }; reset: () => void;
}) {
  useEffect(() => {
    console.error('[harfiyen] sayfa hatası:', error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[72vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <KineticTitle as="h1" text="Bir Şeyler Ters Gitti" className="section-title" />
      <p className="mt-3 text-lg text-[var(--ink-soft)]">
        Sayfa yüklenemedi. Oyundaysan süren kayıtlı, kaldığın yerden devam edebilirsin.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          <RotateCcw aria-hidden className="h-4 w-4" /> Tekrar Dene
        </button>
        <Link href="/" className="btn btn-secondary">Ana Sayfa</Link>
      </div>
      {error.digest && (
        <p className="mt-6 font-mono text-xs text-[var(--ink-soft)]">Hata kodu: {error.digest}</p>
      )}
    </main>
  );
}
