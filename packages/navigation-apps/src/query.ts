/**
 * `application/x-www-form-urlencoded`, exactly as `URLSearchParams#toString` writes it (WHATWG URL
 * standard): letters, digits and `*-._` stay, a space becomes `+`, everything else is UTF-8
 * percent-encoded. Written out so every runtime (Hermes under NitroUI or React Native, Node) builds
 * the same links whether or not its own URLSearchParams follows the standard.
 */
export function formEncode(value: string): string {
  return encodeURIComponent(value)
    .replace(/[!'()~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, '+')
}

/** A query string from ordered pairs. */
export const query = (params: Record<string, string>): string =>
  Object.entries(params)
    .map(([key, value]) => `${formEncode(key)}=${formEncode(value)}`)
    .join('&')
