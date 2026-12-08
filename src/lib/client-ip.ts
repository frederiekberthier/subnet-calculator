// IP-adres van de student voor de toets, opgevraagd bij ip.php op de eigen server (public/ip.php).
// Lukt dat niet (geen PHP, geen verbinding, `npm run dev` geeft de PHP-broncode terug), dan is het onbekend (null).
import { parseIp } from './ipv4'
import { parseIpv6 } from './ipv6'

export const IP_TIMEOUT_MS = 4000

/** Enkel een geldig IPv4- of IPv6-adres wordt aanvaard. */
export function validIp(text: string): string | null {
  const ip = text.trim()
  return ip !== '' && ip.length <= 45 && (parseIp(ip) !== null || parseIpv6(ip) !== null) ? ip : null
}

export async function fetchClientIp(url = './ip.php', timeout = IP_TIMEOUT_MS): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal })
    return response.ok ? validIp(await response.text()) : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
