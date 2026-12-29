import { ONLINE_SOURCES, onlineSourceName } from '@shared/online'
import type { OnlineDiscovery, OnlineSourceId } from '@shared/types'

export interface SearchResult extends OnlineDiscovery {
  source: OnlineSourceId
  relatedQuery?: string
}

export function onlineError(error: unknown): string {
  const message = (error instanceof Error ? error.message : String(error))
    .replace(/^Error invoking remote method '[^']+':\s*/, '').replace(/^Error:\s*/, '')
  if (/HTTP 403/.test(message)) return '暂时拒绝访问（HTTP 403）'
  if (/net::|fetch failed|failed to fetch|ENOTFOUND|ECONN/i.test(message)) return '连接失败，请检查网络后重试'
  return message || '暂时无法连接'
}

// Try just one shorter phrase after a confirmed empty search, never after a network failure alone.
function relatedPhrase(keyword: string): string | undefined {
  if (!/^[\p{Script=Han}]{5,30}$/u.test(keyword)) return
  const words = [...new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(keyword)]
  if (words.length < 3) return
  const tail = keyword.slice(words.at(-2)!.index)
  return tail.length >= 3 ? tail : undefined
}

export async function searchOnline(
  selected: OnlineSourceId,
  keyword: string,
  autoSwitch: boolean,
  // Returning false prevents a superseded search from sending further requests.
  onRequest: (source: OnlineSourceId) => boolean
): Promise<SearchResult | undefined> {
  const sources = [selected]
  if (autoSwitch) sources.push(...ONLINE_SOURCES.filter((s) => s.id !== selected).map((s) => s.id))
  const failures: string[] = []
  const empty: OnlineSourceId[] = []
  for (const source of sources) {
    if (!onRequest(source)) return
    try {
      const result = await window.readex.online.discover(source, keyword)
      if (result.books.length) {
        const reason = failures[0] ?? (empty.length ? `${onlineSourceName(selected)}未找到匹配书籍` : '')
        const switched = reason ? `${reason}，已改用${onlineSourceName(source)}。` : ''
        return { ...result, source, notice: switched + (result.notice ?? '') }
      }
      empty.push(source)
    } catch (e) {
      failures.push(`${onlineSourceName(source)}：${onlineError(e)}`)
    }
  }

  const source = empty.find((id) => id === 'ixdzs') ?? empty[0]
  if (!source) throw new Error(failures.join('；'))
  const relatedQuery = relatedPhrase(keyword)
  if (relatedQuery) {
    if (!onRequest(source)) return
    try {
      const related = await window.readex.online.discover(source, relatedQuery)
      if (related.books.length) {
        const notice = [...failures, `${onlineSourceName(source)}未找到「${keyword}」，以下是按「${relatedQuery}」搜索的相关书籍。`].join('。')
        return { ...related, source, relatedQuery, notice: notice + (related.notice ?? '') }
      }
    } catch { /* The original search was successful; related titles are optional. */ }
  }
  if (failures.length) throw new Error(`${failures.join('；')}。${onlineSourceName(source)}未找到匹配书籍，请换个关键词或粘贴书籍链接。`)
  return { source, books: [] }
}
