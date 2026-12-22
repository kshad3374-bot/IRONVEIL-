import { notFound } from 'next/navigation';
import { PRODUCTS } from '@/lib/catalog';
import { ProductDetailView } from '@/components/ProductDetailView';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  return <ProductDetailView product={product} />;
}
