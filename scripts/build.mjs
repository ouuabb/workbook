import { promises as fs } from 'node:fs'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  root,
  contentRoot,
  assetsRoot,
  styleRoot,
  styleParts,
  startersRoot,
  siteRoot
} from './lib/shared.mjs'
import { loadCourses } from './lib/content.mjs'
import {
  rootPage,
  coursePage,
  lessonPage,
  practicePage,
  sourcePage,
  notFoundPage
} from './lib/pages.mjs'
import { writeZip } from './lib/zip.mjs'

async function build() {
  const courses = await loadCourses()
  const sourcesFile = path.join(contentRoot, 'vue3', 'sources.js')
  const { sources = [] } = existsSync(sourcesFile)
    ? await import(pathToFileURL(sourcesFile).href)
    : { sources: [] }
  await fs.rm(siteRoot, { recursive: true, force: true })
  await fs.mkdir(siteRoot, { recursive: true })

  await fs.mkdir(path.join(siteRoot, 'assets'), { recursive: true })
  const styles = await Promise.all(
    styleParts.map((name) => fs.readFile(path.join(styleRoot, name), 'utf8'))
  )
  await fs.writeFile(path.join(siteRoot, 'assets', 'site.css'), styles.join('\n'), 'utf8')
  await fs.copyFile(path.join(assetsRoot, 'site.js'), path.join(siteRoot, 'assets', 'site.js'))

  if (existsSync(startersRoot)) {
    await fs.cp(startersRoot, path.join(siteRoot, 'starters'), {
      recursive: true,
      filter: (source) =>
        !/node_modules|\.npm-cache|[\\/]dist([\\/]|$)/.test(source)
    })

    for (const course of courses) {
      const starterDir = path.join(startersRoot, course.id)
      if (!existsSync(starterDir)) continue
      const archive = path.join(siteRoot, 'starters', `${course.id}-starter.zip`)
      try {
        await writeZip(starterDir, archive)
      } catch (error) {
        throw new Error(`打包 ${course.id} starter 失败: ${error.message}`)
      }
    }

    // 综合项目与练习版独立于单点 starter，按目录去重后一起打包。
    const projectDirs = new Set([
      ...courses.map((course) => course.projectStarter?.dir).filter(Boolean),
      ...courses.map((course) => course.exerciseStarter?.dir).filter(Boolean)
    ])

    for (const dir of projectDirs) {
      const starterDir = path.join(startersRoot, dir)
      if (!existsSync(starterDir)) continue
      const archive = path.join(siteRoot, 'starters', `${dir}-starter.zip`)
      try {
        await writeZip(starterDir, archive)
      } catch (error) {
        throw new Error(`打包 ${dir} starter 失败: ${error.message}`)
      }
    }
  }

  await fs.writeFile(path.join(siteRoot, 'index.html'), rootPage(courses), 'utf8')
  await fs.writeFile(path.join(siteRoot, 'sources.html'), sourcePage(courses, sources), 'utf8')
  await fs.writeFile(path.join(siteRoot, '404.html'), notFoundPage(courses), 'utf8')
  await fs.writeFile(path.join(siteRoot, '.nojekyll'), '', 'utf8')

  for (const course of courses) {
    const courseDir = path.join(siteRoot, course.id)
    await fs.mkdir(courseDir, { recursive: true })
    await fs.writeFile(path.join(courseDir, 'index.html'), coursePage(course, courses), 'utf8')
    await fs.writeFile(path.join(courseDir, 'practice.html'), practicePage(course, courses), 'utf8')

    for (const lesson of course.lessons) {
      await fs.writeFile(
        path.join(courseDir, `${lesson.slug}.html`),
        lessonPage(course, courses, lesson),
        'utf8'
      )
    }
  }

  await verifyLinks(siteRoot)

  const lessonCount = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  console.log(`构建完成：${courses.length} 门课程，${lessonCount} 个知识点`)
  console.log(`输出目录：${path.relative(root, siteRoot)}`)
}

async function verifyLinks(dir) {
  const files = []
  async function walk(current) {
    const entries = await fs.readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) await walk(full)
      else if (entry.name.endsWith('.html')) files.push(full)
    }
  }
  await walk(dir)

  const missing = []
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8')
    const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1])
    for (const link of links) {
      // starter 的 index.html 使用 Vite 的 /src/main.js；它不是站内页面，跳过。
      if (/^(?:https?:|mailto:|#|data:|\/)/.test(link)) continue
      const cleanLink = link.split('#')[0].split('?')[0]
      if (!cleanLink) continue
      const target = path.resolve(path.dirname(file), cleanLink)
      if (!existsSync(target)) {
        missing.push(`${path.relative(dir, file)} -> ${link}`)
      }
    }
  }

  if (missing.length) {
    throw new Error(`有 ${missing.length} 个本地链接找不到目标：\n${missing.join('\n')}`)
  }
}

build().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
