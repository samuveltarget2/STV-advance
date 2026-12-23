import { getSite } from '@/lib/site';
import Home from '@/components/Home';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const data = await getSite();
  return <Home {...data} />;
}
