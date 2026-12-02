// 只用于本地预览生成后的 site/；GitHub Pages 由 Actions 直接发布，不需要这个服务。
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const siteRoot = path.join(root, '..', 'site')
const port = Number(process.env.PORT || 4174)

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.tgz': 'application/gzip',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  let pathname = decodeURIComponent(url.pathname)
  if (pathname === '/') pathname = '/index.html'

  const file = path.resolve(siteRoot, '.' + pathname)
  if (!file.startsWith(siteRoot)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }

  fs.readFile(file, (error, data) => {
    if (error) {
      const notFound = path.join(siteRoot, '404.html')
      fs.readFile(notFound, (readError, html) => {
        res.writeHead(404, { 'Content-Type': mime['.html'] })
        res.end(readError ? 'Not found' : html)
      })
      return
    }

    res.writeHead(200, {
      'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    })
    res.end(data)
  })
})

server.listen(port, '127.0.0.1', () => {
  console.log(`本地预览：http://127.0.0.1:${port}/`)
  console.log('按 Ctrl+C 停止。')
})
