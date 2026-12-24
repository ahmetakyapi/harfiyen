import Link from 'next/link';
import { AuthForm } from './AuthForm';
import { KineticTitle } from '@/components/motion/KineticTitle';

const COPY = {
  login: {
    title: 'Giriş Yap', lead: 'Serin ve sürelerin seni bekliyor.',
    other: 'Hesabın yok mu?', otherLabel: 'Üye Ol', otherHref: '/register',
  },
  register: {
    title: 'Üye Ol', lead: 'Bir kullanıcı adı ve şifre yeter.',
    other: 'Zaten üye misin?', otherLabel: 'Giriş Yap', otherHref: '/login',
  },
} as const;

// Tek iş, tek sütun: form.
export function AuthScreen({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const copy = COPY[mode];
  return (
    <main className="page-enter mx-auto w-full max-w-sm px-4 pb-20 pt-8 sm:pt-20">
      <KineticTitle text={copy.title} className="page-title" />
      <p className="mb-8 mt-2 text-lg text-[var(--ink-soft)]">
        {next?.startsWith('/play/')
          ? mode === 'register' ? 'Üye olunca bulmacaya geçersin.' : 'Girişten sonra bulmacaya geçersin.'
          : copy.lead}
      </p>
      <AuthForm mode={mode} next={next} />
      <p className="mt-6 text-center text-[var(--ink-soft)]">
        {copy.other}{' '}
        <Link className="ink-link font-semibold text-[var(--accent)]" href={next ? `${copy.otherHref}?next=${encodeURIComponent(next)}` : copy.otherHref}>
          {copy.otherLabel}
        </Link>
      </p>
    </main>
  );
}
