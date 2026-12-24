import { AuthScreen } from '@/components/auth/AuthScreen';

export const metadata = { title: 'Giriş Yap', description: 'Harfiyen hesabına giriş yap, serine kaldığın yerden devam et.' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <AuthScreen mode="login" next={(await searchParams).next} />;
}
