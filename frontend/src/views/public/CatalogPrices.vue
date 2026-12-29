<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import http, { useMock } from '@/api/axios'

interface Sku {
  sku: string
  title: string
  price_usdt: number
  duration_days: number
  bind_account_required: boolean
}

const { t, te } = useI18n()
const state = ref<'demo' | 'loading' | 'ready' | 'empty' | 'unavailable'>(useMock() ? 'demo' : 'loading')
// Match backend/app/services/shop.py. Only the explicit demo build uses these prices.
const products = ref<Sku[]>(useMock() ? [
  { sku: 'order_slot', title: '', price_usdt: 50, duration_days: 30, bind_account_required: true },
  { sku: 'follow_slot', title: '', price_usdt: 30, duration_days: 30, bind_account_required: false },
  { sku: 'lead_role', title: '', price_usdt: 100, duration_days: 30, bind_account_required: false },
  { sku: 'express_slot', title: '', price_usdt: 80, duration_days: 30, bind_account_required: true }
] : [])

onMounted(async () => {
  if (state.value === 'demo') return
  try {
    const skus = await http.get<Sku[]>('/shop/skus', { meta: { silent: true } })
    if (!Array.isArray(skus)) {
      state.value = 'unavailable'
      return
    }
    products.value = skus
    state.value = skus.length ? 'ready' : 'empty'
  } catch {
    state.value = 'unavailable'
  }
})
</script>

<template>
  <div class="catalog">
    <p class="notice" role="status">{{ t('marketing.pricing.catalog.' + state) }}</p>
    <ul v-if="products.length" class="products">
      <li v-for="product in products" :key="product.sku">
        <div>
          <h3>{{ te('marketing.pricing.items.' + product.sku + '.name') ? t('marketing.pricing.items.' + product.sku + '.name') : product.title }}</h3>
          <p v-if="te('marketing.pricing.items.' + product.sku + '.note')">{{ t('marketing.pricing.items.' + product.sku + '.note') }}</p>
        </div>
        <span class="binding">{{ t('marketing.pricing.catalog.' + (product.bind_account_required ? 'bound' : 'unbound')) }}</span>
        <div class="price m-num">
          <strong>{{ product.price_usdt }}</strong> USDT
          <span>{{ t('marketing.pricing.catalog.period', { days: product.duration_days }) }}</span>
        </div>
      </li>
    </ul>
    <p class="terms">{{ t('marketing.pricing.catalog.terms') }}</p>
  </div>
</template>

<style scoped>
.marketing-site .catalog { color: var(--m-ink); }
.marketing-site .notice,
.marketing-site .terms { color: var(--m-ink-2); font-size: 14px; line-height: 1.55; }
.marketing-site .notice { padding: 12px 16px; border-left: 3px solid var(--m-accent); background: var(--m-paper-2); }
.marketing-site .products { margin: 20px 0; padding: 0; list-style: none; border-top: 1px solid var(--m-line-strong); }
.marketing-site li {
  display: grid;
  align-items: center;
  gap: 16px 24px;
  grid-template-columns: 2fr 1fr 1fr;
  padding: 24px 0;
  border-bottom: 1px solid var(--m-line);
}
.marketing-site h3 { font-size: 21px; letter-spacing: -.02em; margin-bottom: 4px; }
.marketing-site li p,
.marketing-site .binding { font-size: 14px; color: var(--m-ink-2); }
.marketing-site .price { text-align: right; font-size: 14px; }
.marketing-site .price strong { font-size: 28px; color: var(--m-accent); }
.marketing-site .price span { display: block; font-size: 12px; color: var(--m-ink-3); }
.marketing-site .terms { margin-top: 16px; }
@media (max-width: 640px) {
  .marketing-site li { grid-template-columns: 1fr; gap: 8px; }
  .marketing-site .price { text-align: left; }
  .marketing-site .price span { display: inline; margin-left: 8px; }
}
</style>
