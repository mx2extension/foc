import ShopAd from '@/components/ShopAd'
import type { Metadata } from 'next'
import AliExpressStorefront from '@/components/AliExpressStorefront'

export const metadata: Metadata = {
  title: 'Shop on AliExpress | FindOneCampus',
  description: 'Discover eligible AliExpress products through FindOneCampus. Shop directly on AliExpress.',
}

export default function ShopPage() {
  return <><ShopAd placement="shop_top" /><AliExpressStorefront /></>
}
