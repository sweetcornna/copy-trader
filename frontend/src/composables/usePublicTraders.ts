import { onMounted, ref } from 'vue'
import http, { useMock } from '@/api/axios'
import { useAuthStore } from '@/stores/auth'

// Only these catalogue fields are shown. Source-specific stats have no shared units.
interface ListedTrader {
  id: number
  display_name: string | null
  exchange: string | null
  last_active_at: string | null
  listed: boolean
}

type Source = 'demo' | 'guest' | 'loading' | 'catalogue' | 'empty' | 'unavailable'

export function usePublicTraders() {
  const auth = useAuthStore()
  const traders = ref<ListedTrader[]>([])
  const source = ref<Source>(useMock() ? 'demo' : auth.isAuthed ? 'loading' : 'guest')

  onMounted(async () => {
    // The catalogue requires sign-in. Public visitors see separately labelled examples.
    if (source.value !== 'loading') return
    try {
      const page = await http.get<{ items: ListedTrader[] }>('/traders/', {
        params: { listed: true, page_size: 6 },
        meta: { silent: true }
      })
      traders.value = page.items.filter((trader) => trader.listed === true)
      source.value = traders.value.length ? 'catalogue' : 'empty'
    } catch {
      source.value = 'unavailable'
    }
  })

  return { traders, source }
}
