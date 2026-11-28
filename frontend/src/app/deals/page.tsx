import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Listing, type Params } from '@/components/store/Listing';

export const metadata: Metadata = { title: "Today's Deals" };

export default async function DealsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  return (
    <>
      <Header />
      <Listing
        basePath="/deals"
        heading="Today's Deals"
        params={{ ...sp, discount: sp.discount ?? '20', sort: sp.sort ?? 'discount' }}
      />
    </>
  );
}
