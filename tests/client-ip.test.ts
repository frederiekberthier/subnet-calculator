import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchClientIp, validIp } from '../src/lib/client-ip'

const respond = (body: string, ok = true) => vi.fn(async () => ({ ok, text: async () => body }) as Response)

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('IP-adres voor de toets', () => {
  it('aanvaardt enkel een geldig IPv4- of IPv6-adres', () => {
    expect(validIp(' 193.190.1.2\n')).toBe('193.190.1.2')
    expect(validIp('2a02:1810::1')).toBe('2a02:1810::1')
    expect(validIp('<?php echo $x;')).toBeNull()
    expect(validIp('')).toBeNull()
    expect(validIp('300.1.1.1')).toBeNull()
  })

  it('geldig antwoord van ip.php', async () => {
    const fetch = respond('81.82.83.84')
    vi.stubGlobal('fetch', fetch)
    expect(await fetchClientIp()).toBe('81.82.83.84')
    expect(fetch).toHaveBeenCalledWith('./ip.php', expect.objectContaining({ cache: 'no-store' }))
  })

  it('PHP-broncode als antwoord (ontwikkelserver of server zonder PHP) → onbekend', async () => {
    vi.stubGlobal('fetch', respond("<?php\nheader('Content-Type: text/plain');\necho $_SERVER['REMOTE_ADDR'];"))
    expect(await fetchClientIp()).toBeNull()
  })

  it('foutcode → onbekend', async () => {
    vi.stubGlobal('fetch', respond('Not found', false))
    expect(await fetchClientIp()).toBeNull()
  })

  it('netwerkfout → onbekend', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
    expect(await fetchClientIp()).toBeNull()
  })

  it('time-out → onbekend', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))),
      ),
    )
    const result = fetchClientIp('./ip.php', 1000)
    await vi.advanceTimersByTimeAsync(1000)
    expect(await result).toBeNull()
  })
})
