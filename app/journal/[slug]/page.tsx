import { Frame, metadata } from '@/lib/storefront/server';
import { isPage } from '@/lib/storefront/content';
import { notFound } from 'next/navigation';
import { Article } from '@/app/components/Journal';
type Props = { params: Promise<{ slug: string }> };
async function article({ params }: Props) {
  const id = 'article-' + (await params).slug;
  if (!isPage(id)) notFound();
  return id;
}
export async function generateMetadata(props: Props) {
  return metadata(await article(props));
}
export default async function Page(props: Props) {
  return (
    <Frame id={await article(props)}>
      <Article />
    </Frame>
  );
}
