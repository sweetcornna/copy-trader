<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import CatalogPrices from '@/views/public/CatalogPrices.vue'

const { t, locale } = useI18n()
const isZh = computed(() => locale.value === 'zh-CN')

/* ── FAQ ── */
interface Faq { q: string; a: string }
const faqs = computed<Faq[]>(() =>
  ['q1', 'q2', 'q3', 'q4'].map((k) => ({
    q: t(`marketing.pricing.faq.${k}.q`),
    a: t(`marketing.pricing.faq.${k}.a`)
  }))
)
const openFaq = ref<number>(0)
function toggleFaq(i: number) {
  openFaq.value = openFaq.value === i ? -1 : i
}

/* ── reveal on scroll (progressive enhancement; content visible by default) ── */
const reduceMotion = ref(false)
let io: IntersectionObserver | undefined
let failsafe: ReturnType<typeof setTimeout> | undefined

onMounted(async () => {
  await nextTick()
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if ('IntersectionObserver' in window && !reduceMotion.value) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io?.unobserve(e.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    )
    document.querySelectorAll('.marketing-site .rv').forEach((el) => io?.observe(el))
    // failsafe: reveal everything after 2.6s no matter what
    failsafe = setTimeout(() => {
      document.querySelectorAll('.marketing-site .rv').forEach((el) => el.classList.add('in'))
    }, 2600)
  }
})

onBeforeUnmount(() => {
  io?.disconnect()
  if (failsafe) clearTimeout(failsafe)
})
</script>

<template>
  <!-- root carries .marketing-site so the light Swiss theme + --m-* tokens
       cascade into this page even though MarketingLayout already wraps it. -->
  <div class="marketing-site pricing-page" :class="{ 'lang-zh': isZh }">
    <!-- ░░ HEADER ░░ -->
    <section class="m-wrap sec-head rv">
      <div>
        <div class="sec-idx">{{ t('marketing.pricing.head.idx') }}</div>
        <h2>{{ t('marketing.pricing.head.titleLine1') }}<br /><span class="it">{{ t('marketing.pricing.head.titleLine2') }}</span></h2>
      </div>
      <p class="right">
        {{ t('marketing.pricing.head.rightLead') }}<span class="ink">{{ t('marketing.pricing.head.rightInk') }}</span>{{ t('marketing.pricing.head.rightTail') }}
      </p>
    </section>

    <section class="m-wrap rv">
      <CatalogPrices />
    </section>

    <!-- ░░ FAQ ░░ -->
    <section class="m-wrap section faq-wrap rv">
      <div class="sec-head">
        <div>
          <div class="sec-idx">{{ t('marketing.pricing.faq.idx') }}</div>
          <h2>{{ t('marketing.pricing.faq.titleLine1') }}<br /><span class="it">{{ t('marketing.pricing.faq.titleLine2') }}</span></h2>
        </div>
        <p class="right">
          {{ t('marketing.pricing.faq.right') }}
        </p>
      </div>

      <div class="faq-list">
        <div
          v-for="(f, i) in faqs"
          :key="f.q"
          class="faq"
          :class="{ open: openFaq === i }"
        >
          <button class="faq-q m-mono-ctrl" type="button" :aria-expanded="openFaq === i" @click="toggleFaq(i)">
            <span class="qno m-num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="qt">{{ f.q }}</span>
            <span class="qx" aria-hidden="true">{{ openFaq === i ? '−' : '+' }}</span>
          </button>
          <div v-show="openFaq === i" class="faq-a">
            <p>{{ f.a }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ░░ FINAL CTA ░░ -->
    <section class="m-wrap">
      <div class="finalcta rv">
        <div class="fc-watermark" aria-hidden="true">
          <span class="fw-fig">CT</span>
          <span class="fw-unit">COPY TRADER</span>
        </div>
        <div class="fc-grid">
          <div>
            <h2>{{ t('marketing.pricing.final.titleLine1') }}<br /><span class="it">{{ t('marketing.pricing.final.titleLine2') }}</span> <span class="mark">{{ t('marketing.pricing.final.titleMark') }}</span></h2>
          </div>
          <div>
            <p class="fc-sub">
              {{ t('marketing.pricing.final.sub') }}
            </p>
            <router-link class="m-btn-2 accent big" to="/register"
              >{{ t('marketing.pricing.final.cta') }} <span class="arw">→</span></router-link
            >
            <div class="fc-fine">{{ t('marketing.pricing.final.fine') }}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* All selectors nested under .marketing-site so light Swiss styling
   never reaches the dark D1 console, and wins over global.css. */

.marketing-site.pricing-page {
  padding-top: clamp(40px, 5vw, 72px);
  padding-bottom: clamp(48px, 6vw, 80px);
}

.marketing-site .ink { color: var(--m-ink); }
.marketing-site .accent { color: var(--m-accent); }

/* ── section header ── */
.marketing-site .sec-head {
  display: grid;
  grid-template-columns: 7fr 5fr;
  gap: 40px;
  align-items: end;
  margin-bottom: 46px;
}
.marketing-site .sec-idx {
  font-family: var(--m-font-mono);
  font-size: 11px;
  color: var(--m-accent);
  letter-spacing: 0.1em;
  margin-bottom: 18px;
}
.marketing-site .sec-head h2 {
  font-size: clamp(30px, 3.6vw, 46px);
  line-height: 1.02;
  font-weight: 600;
  letter-spacing: -0.03em;
  text-wrap: balance;
}
.marketing-site .sec-head h2 .it {
  font-family: var(--m-font-serif);
  font-style: italic;
  font-weight: 400;
}
.marketing-site .sec-head .right {
  font-size: 15px;
  color: var(--m-ink-2);
  line-height: 1.55;
  letter-spacing: -0.01em;
  padding-bottom: 4px;
}
.marketing-site .section { padding-top: clamp(64px, 8vw, 118px); }

/* ── shared button (local; layout's .m-btn is scoped to the layout) ── */
.marketing-site .m-btn-2 {
  font-family: var(--m-font-display) !important;
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: -0.01em;
  padding: 9px 17px;
  border: 1px solid var(--m-ink);
  background: var(--m-ink);
  color: var(--m-paper);
  cursor: pointer;
  border-radius: var(--m-radius);
  transition: background 0.15s, color 0.15s, border-color 0.15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
}
.marketing-site .m-btn-2 .arw { font-family: var(--m-font-mono); font-weight: 400; }
.marketing-site .m-btn-2.ghost {
  background: transparent;
  color: var(--m-ink);
  border: 1px solid var(--m-line-strong);
}
.marketing-site .m-btn-2.ghost:hover {
  background: var(--m-ink);
  color: var(--m-paper);
  border-color: var(--m-ink);
}
.marketing-site .m-btn-2.accent {
  background: var(--m-accent);
  border-color: var(--m-accent);
  color: var(--m-paper);
}
.marketing-site .m-btn-2.accent:hover {
  background: var(--m-ink);
  border-color: var(--m-ink);
}
.marketing-site .m-btn-2.big { font-size: 15px; padding: 13px 22px; }

/* ── FAQ ── */
.marketing-site .faq-list {
  border-top: 1px solid var(--m-ink);
}
.marketing-site .faq { border-bottom: 1px solid var(--m-line); }
.marketing-site .faq-q {
  width: 100%;
  display: grid;
  grid-template-columns: 48px 1fr 24px;
  align-items: center;
  gap: 18px;
  padding: 24px 0;
  background: none;
  border: 0;
  text-align: left;
  cursor: pointer;
  color: var(--m-ink);
  transition: color 0.15s;
}
.marketing-site .faq-q:hover { color: var(--m-accent); }
.marketing-site .faq-q .qno {
  font-size: 12px;
  color: var(--m-accent);
  letter-spacing: 0.04em;
}
.marketing-site .faq-q .qt {
  font-family: var(--m-font-display);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.marketing-site .faq-q .qx {
  font-family: var(--m-font-mono);
  font-size: 20px;
  color: var(--m-ink-3);
  text-align: right;
  font-weight: 400;
}
.marketing-site .faq.open .faq-q .qx { color: var(--m-accent); }
.marketing-site .faq-a { padding: 0 0 26px 66px; }
.marketing-site .faq-a p {
  font-size: 14.5px;
  color: var(--m-ink-2);
  line-height: 1.62;
  letter-spacing: -0.005em;
  max-width: 64ch;
  text-wrap: pretty;
}

/* ── final cta ── */
.marketing-site .finalcta {
  background: var(--m-ink);
  color: var(--m-paper);
  border-radius: 4px;
  padding: clamp(48px, 6vw, 84px) clamp(28px, 4vw, 64px);
  margin-top: clamp(64px, 8vw, 118px);
  position: relative;
  overflow: hidden;
}
.marketing-site .finalcta .fc-grid {
  display: grid;
  grid-template-columns: 7fr 5fr;
  gap: 48px;
  align-items: end;
  position: relative;
  z-index: 2;
}
.marketing-site .finalcta h2 {
  font-size: clamp(34px, 4.6vw, 62px);
  line-height: 0.98;
  font-weight: 600;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.marketing-site .finalcta h2 .it {
  font-family: var(--m-font-serif);
  font-style: italic;
  font-weight: 400;
}
.marketing-site .finalcta h2 .mark { color: var(--m-accent); }
.marketing-site .finalcta .fc-sub {
  font-size: 16px;
  color: rgba(252, 252, 250, 0.62);
  line-height: 1.55;
  margin-bottom: 26px;
  letter-spacing: -0.01em;
  text-wrap: pretty;
}
.marketing-site .finalcta .fc-fine {
  font-family: var(--m-font-mono);
  font-size: 11px;
  color: rgba(252, 252, 250, 0.45);
  letter-spacing: 0.03em;
  margin-top: 18px;
}
.marketing-site .fc-watermark {
  position: absolute;
  right: clamp(-12px, -1vw, 0px);
  bottom: clamp(-28px, -3vw, -12px);
  z-index: 1;
  pointer-events: none;
  user-select: none;
  line-height: 0.82;
  text-align: right;
}
.marketing-site .fc-watermark .fw-fig {
  font-family: var(--m-font-mono);
  font-weight: 500;
  font-size: clamp(120px, 21vw, 300px);
  letter-spacing: -0.04em;
  color: rgba(255, 77, 0, 0.085);
  display: block;
}
.marketing-site .fc-watermark .fw-fig .lt {
  font-family: var(--m-font-serif);
  font-style: italic;
  font-weight: 400;
}
.marketing-site .fc-watermark .fw-unit {
  font-family: var(--m-font-mono);
  font-weight: 500;
  font-size: clamp(20px, 3vw, 42px);
  letter-spacing: 0.04em;
  color: rgba(255, 77, 0, 0.1);
  display: block;
  margin-top: clamp(-18px, -1.4vw, -8px);
  padding-right: clamp(8px, 1vw, 18px);
}

/* ── CJK italic discipline ──────────────────────────────────────
   Newsreader/Songti faux-italic on CJK glyphs looks off. In zh mode
   we drop the slant on serif-italic emphasis spans and lean on the
   accent colour + weight instead — same editorial emphasis, clean
   CJK rendering. Latin terms (e.g. "alpha") are unaffected because
   they sit in their own .it span and the page only flags zh here. */
.marketing-site.lang-zh .sec-head h2 .it {
  font-style: normal;
  color: var(--m-accent);
  font-weight: 600;
}
/* ── reveal (progressive enhancement — visible by default) ── */
.marketing-site .rv { opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .marketing-site .rv {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .marketing-site .rv.in { opacity: 1; transform: none; }
}

@media (max-width: 960px) {
  .marketing-site .sec-head,
  .marketing-site .finalcta .fc-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
}

@media (max-width: 640px) {
  /* FAQ: tighter index column so long questions don't overflow */
  .marketing-site .faq-q {
    grid-template-columns: 30px 1fr 22px;
    gap: 10px;
    padding: 20px 0;
  }
  .marketing-site .faq-q .qt { font-size: 15px; }
  .marketing-site .faq-a { padding-left: 40px; padding-bottom: 22px; }

}

@media (max-width: 420px) {
  .marketing-site.pricing-page { padding-top: clamp(28px, 8vw, 40px); }
  .marketing-site .faq-q { grid-template-columns: 26px 1fr 20px; gap: 8px; }
  .marketing-site .faq-a { padding-left: 34px; }
}
</style>
