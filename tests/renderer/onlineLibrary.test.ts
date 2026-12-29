// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReadexApi } from '../../src/shared/global'
import type { OnlineDiscovery } from '../../src/shared/types'
import { OnlineLibraryView } from '../../src/renderer/src/components/OnlineLibraryView'

const book = { source: 'ixdzs', title: '测试书', url: 'https://ixdzs8.com/read/456/' } as const
const blocked = new Error("Error invoking remote method 'online:discover': Error: 网站返回 HTTP 403，请稍后重试")
let root: Root
let host: HTMLElement
const discover = vi.fn<ReadexApi['online']['discover']>()
const add = vi.fn<ReadexApi['online']['add']>()
const input = () => host.querySelector<HTMLInputElement>('.online-search input')!
const click = async (selector: string) => {
  await act(async () => { host.querySelector<HTMLElement>(selector)!.click() })
}
async function search(value: string): Promise<void> {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input(), value)
    input().dispatchEvent(new Event('input', { bubbles: true }))
  })
  await click('button[type=submit]')
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  discover.mockReset().mockResolvedValue({ books: [book] })
  add.mockReset()
  window.readex = { online: { discover, add } } as unknown as ReadexApi
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => {
    root.render(createElement(OnlineLibraryView, { onOpen: vi.fn(), onLibraryChanged: vi.fn() }))
  })
  discover.mockClear()
})
afterEach(async () => {
  await act(async () => { root.unmount() })
  host.remove()
  vi.unstubAllGlobals()
})

describe('online library search', () => {
  it('keeps the query across tabs and reports the real source when Biquge returns 403', async () => {
    await search('测试书')
    expect(discover).toHaveBeenCalledTimes(1)
    discover.mockClear().mockRejectedValueOnce(blocked)
    await click('.online-source-tabs button:first-child')
    expect(discover.mock.calls).toEqual([['biquge', '测试书'], ['ixdzs', '测试书']])
    expect(input().value).toBe('测试书')
    expect(host.querySelector('.online-list-heading')?.textContent).toContain('爱下电子书')
    expect(host.textContent).not.toMatch(/remote method|online:discover|Error:/)
    expect(host.querySelector('.online-book-card h2')?.textContent).toBe(book.title)
  })

  it('marks shorter phrase matches as related without overwriting the user input', async () => {
    discover.mockResolvedValueOnce({ books: [] }).mockRejectedValueOnce(blocked)
    await search('海边旅行日记')
    expect(discover.mock.calls).toEqual([['ixdzs', '海边旅行日记'], ['biquge', '海边旅行日记'], ['ixdzs', '旅行日记']])
    expect(host.querySelector('.online-list-heading h2')?.textContent).toContain('相关书籍')
    expect(host.querySelector('.online-notice')?.textContent).toContain('「旅行日记」')
    expect(input().value).toBe('海边旅行日记')
  })

  it('does not contact a second site when auto-switch is disabled', async () => {
    await click('input[type=checkbox]')
    discover.mockResolvedValueOnce({ books: [] })
    await search('书名')
    expect(discover.mock.calls).toEqual([['ixdzs', '书名']])
    expect(host.querySelector('.online-empty')?.textContent).toContain('没有找到')
    expect(host.querySelector('.online-error')).toBeNull()
  })

  it('does not claim zero results or retry partial terms on network errors', async () => {
    discover.mockRejectedValueOnce(new Error('net::ERR_TIMED_OUT')).mockRejectedValueOnce(blocked)
    await search('海边旅行日记')
    expect(discover).toHaveBeenCalledTimes(2)
    expect(host.querySelector('.online-list-heading')).toBeNull()
    expect(host.textContent).toContain('连接失败')
    expect(host.textContent).not.toMatch(/remote method|net::|0 本/)
    await click('.online-error button')
    expect(host.querySelector('.online-error')).toBeNull()
    expect(host.querySelector('.online-book-card')).not.toBeNull()
  })

  it('ignores obsolete responses before dispatching any more searches', async () => {
    let finish!: (value: OnlineDiscovery) => void
    discover.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    await search('旧的关键词')
    await search('新的关键词')
    await act(async () => { finish({ books: [] }) })
    expect(discover).toHaveBeenCalledTimes(2)
    expect(host.querySelector('.online-book-card h2')?.textContent).toBe(book.title)
    expect(input().value).toBe('新的关键词')
  })

  it('opens links directly and retries the clicked book rather than sending its URL as a search', async () => {
    add.mockRejectedValue(blocked)
    await search(book.url)
    await click('.online-error button')
    expect(discover).not.toHaveBeenCalled()
    expect(add.mock.calls).toEqual([[book.url], [book.url]])
  })
})
