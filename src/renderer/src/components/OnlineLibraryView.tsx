import { useEffect, useRef, useState } from 'react'
import { BookOpen, ExternalLink, Globe, LoaderCircle, Search } from 'lucide-react'
import type { OnlineSourceId } from '@shared/types'
import { ONLINE_SOURCES, onlineSearchUrl, onlineSourceName } from '@shared/online'
import { onlineError, searchOnline, type SearchResult } from '../onlineSearch'

interface Props { onOpen: (bookId: string) => void; onLibraryChanged: () => Promise<unknown> }
const isLink = (value: string): boolean => /^https?:\/\//i.test(value.trim())

export function OnlineLibraryView({ onOpen, onLibraryChanged }: Props): React.JSX.Element {
  const [source, setSource] = useState<OnlineSourceId>('ixdzs')
  const [autoSwitch, setAutoSwitch] = useState(true)
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [result, setResult] = useState<SearchResult>()
  const [loading, setLoading] = useState<OnlineSourceId>()
  const [opening, setOpening] = useState<string>()
  const [error, setError] = useState<{ message: string; url?: string }>()
  const request = useRef(0)
  const keyword = isLink(query) ? '' : query.trim()
  const books = result?.books ?? []

  const discover = async (selected: OnlineSourceId, search: string): Promise<void> => {
    const ticket = ++request.current
    setSubmitted(search); setError(undefined); setResult(undefined)
    try {
      const results = await searchOnline(selected, search, autoSwitch, (current) => {
        if (request.current !== ticket) return false
        setLoading(current)
        return true
      })
      if (request.current === ticket) setResult(results)
    } catch (e) {
      if (request.current === ticket) setError({ message: onlineError(e) })
    } finally {
      if (request.current === ticket) setLoading(undefined)
    }
  }

  useEffect(() => {
    void discover(source, '')
    return () => { request.current++ }
  }, [])

  const open = async (url: string): Promise<void> => {
    if (opening) return
    request.current++
    setLoading(undefined); setOpening(url); setError(undefined)
    try {
      const book = await window.readex.online.add(url.trim())
      await onLibraryChanged()
      onOpen(book.id)
    } catch (e) { setError({ message: onlineError(e), url }) }
    finally { setOpening(undefined) }
  }
  const submit = (): void => {
    if (opening || (loading && !isLink(query) && keyword === submitted)) return
    if (isLink(query)) void open(query)
    else void discover(source, keyword)
  }

  return <main className="library-view online-library">
    <header className="library-header">
      <div><p className="eyebrow">在线阅读</p><h1>在线书库</h1>
        <p className="library-subtitle">搜索书名或作者，也可以粘贴书籍链接。读过的章节会保存在本机。</p></div>
      <button className="secondary-button" type="button" onClick={() => void window.readex.system.openExternal(onlineSearchUrl(source, keyword))}><ExternalLink size={16} />{keyword ? '原站搜索' : '打开原站'}</button>
    </header>
    <div className="online-source-tabs" role="group" aria-label="选择在线书源">
      {ONLINE_SOURCES.map((p) => <button className={`secondary-button ${p.id === source ? 'active' : ''}`} aria-pressed={p.id === source} disabled={!!opening} type="button" key={p.id} onClick={() => {
        setSource(p.id)
        void discover(p.id, keyword)
      }}><Globe size={16}/>{p.name}</button>)}
      <label><input type="checkbox" checked={autoSwitch} disabled={!!loading || !!opening} onChange={(e) => setAutoSwitch(e.target.checked)}/> 无结果或连接失败时自动换源</label>
    </div>
    <form className="online-search" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <label className="search-field"><Search size={17}/><input aria-label="搜索在线书籍或粘贴链接" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`在${onlineSourceName(source)}搜索，或粘贴书籍链接`} maxLength={200}/></label>
      <button className="primary-button" type="submit" disabled={!!opening || (!!loading && !isLink(query) && keyword === submitted)}>{opening ? '正在读取目录…' : '搜索 / 打开'}</button>
    </form>
    {result?.notice && <p className="online-notice" role="status">{result.notice}</p>}
    {error && <div className="online-error" role="alert"><p>{error.message}</p><button className="secondary-button" type="button" onClick={() => error.url ? void open(error.url) : void discover(source, submitted)}>重试</button></div>}
    {loading && <div className="online-empty" role="status"><LoaderCircle size={24} className="spin"/><p>正在连接{onlineSourceName(loading)}…</p></div>}
    {result && <>
      <div className="online-list-heading"><h2>{result.relatedQuery ? '相关书籍' : submitted ? '搜索结果' : '网站推荐'} · {onlineSourceName(result.source)}</h2><span>{books.length} 本</span></div>
      {!books.length && <div className="online-empty"><BookOpen size={30}/><p>暂时没有找到书籍，换个关键词或粘贴书籍链接试试。</p></div>}
      <div className="online-book-grid">{books.map((book) => <article className="online-book-card" key={book.url}>
        <div className="online-book-mark"><BookOpen size={24}/></div>
        <div><h2>{book.title}</h2><p className="online-author">{[book.author, onlineSourceName(book.source)].filter(Boolean).join(' · ')}</p>{book.description && <p className="online-description">{book.description}</p>}</div>
        <button className="secondary-button" type="button" disabled={!!opening} onClick={() => void open(book.url)}>{opening === book.url ? '读取完整目录…' : '加入书库并阅读'}</button>
      </article>)}</div>
    </>}
  </main>
}
