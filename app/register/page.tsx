import { AuthScreen } from '@/components/auth/AuthScreen';

export const metadata = { title: 'Üye Ol', description: 'Harfiyen’e üye ol, günün bulmacalarını çöz ve sıralamaya gir.' };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <AuthScreen mode="register" next={(await searchParams).next} />;
}
