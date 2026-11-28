import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Listing, parseParams, type Params } from '@/components/store/Listing';
import { findCategory } from '@/lib/catalog';

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const input = parseParams(await searchParams);
  const cat = input.category ? findCategory(input.category)?.node.name : undefined;
  return { title: input.q ? `${input.q} - Search results` : cat ? `Shop ${cat}` : 'All products' };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <>
      <Header />
      <Listing params={await searchParams} />
    </>
  );
}
