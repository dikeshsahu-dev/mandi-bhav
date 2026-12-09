import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = globalThis.process.cwd()
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

describe('final QA release guards', () => {
  it('ships security headers and safe cache rules', () => {
    const config = JSON.parse(read('vercel.json'))
    const allHeaders = config.headers.flatMap((entry) => entry.headers)
    const byKey = Object.fromEntries(allHeaders.map((header) => [header.key, header.value]))

    expect(byKey['X-Content-Type-Options']).toBe('nosniff')
    expect(byKey['X-Frame-Options']).toBe('SAMEORIGIN')
    expect(byKey['Referrer-Policy']).toContain('strict-origin')
    expect(byKey['Permissions-Policy']).toContain('microphone=(self)')
    expect(byKey['Content-Security-Policy-Report-Only']).toContain("default-src 'self'")
  })

  it('ships crawlable robots, sitemap and social metadata', () => {
    expect(read('public/robots.txt')).toContain('Sitemap: https://mandi-bhav-drab.vercel.app/sitemap.xml')
    expect(read('public/sitemap.xml')).toContain('<loc>https://mandi-bhav-drab.vercel.app/</loc>')

    const html = read('index.html')
    expect(html).toContain('rel="canonical"')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('application/ld+json')
    expect(html).toContain('<noscript>')
  })

  it('keeps all 14 language dictionaries at key parity', async () => {
    const codes = ['hi', 'en', 'cg', 'mr', 'or', 'bn', 'pa', 'gu', 'te', 'ta', 'kn', 'ml', 'as', 'ur']
    const dictionaries = await Promise.all(
      codes.map(async (code) => (await import(`../i18n/lang/${code}.js`)).default),
    )
    const flatten = (value, prefix = '', keys = []) => {
      for (const [key, child] of Object.entries(value)) {
        const next = prefix ? `${prefix}.${key}` : key
        if (child && typeof child === 'object') flatten(child, next, keys)
        else keys.push(next)
      }
      return keys.sort()
    }
    const expected = flatten(dictionaries[0])
    for (const dictionary of dictionaries) {
      expect(flatten(dictionary)).toEqual(expected)
    }
    expect(expected.length).toBeGreaterThan(500)
  })

  it('does not use unsafe HTML injection APIs in app source', () => {
    const files = []
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory() && entry.name !== '__tests__') walk(full)
        else if (/\.(js|jsx)$/.test(entry.name)) files.push(full)
      }
    }
    walk(path.join(root, 'src'))
    const source = files.map((file) => fs.readFileSync(file, 'utf8')).join('\n')
    expect(source).not.toContain('dangerouslySetInnerHTML')
    expect(source).not.toMatch(/\beval\s*\(/)
  })
})
