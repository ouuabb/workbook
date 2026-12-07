import { promises as fs } from 'node:fs'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { contentRoot, cleanLesson, cleanPracticeTitle, makePractice } from './shared.mjs'

async function loadCourses() {
  const entries = await fs.readdir(contentRoot, { withFileTypes: true })
  const courses = []

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const dir = path.join(contentRoot, entry.name)
    const courseFile = path.join(dir, 'course.js')
    const lessonsFile = path.join(dir, 'lessons.js')
    const extrasFile = path.join(dir, 'extras.js')
    const practiceFile = path.join(dir, 'practice.js')
    if (!existsSync(courseFile) || !existsSync(lessonsFile)) continue

    const { default: course } = await import(pathToFileURL(courseFile).href)
    const { lessons: rawLessons } = await import(pathToFileURL(lessonsFile).href)
    const { default: extras = {} } = existsSync(extrasFile)
      ? await import(pathToFileURL(extrasFile).href)
      : { default: {} }
    const { practices = {} } = existsSync(practiceFile)
      ? await import(pathToFileURL(practiceFile).href)
      : { practices: {} }
    const lessons = rawLessons.map((lesson) => {
      const merged = {
        ...cleanLesson(lesson),
        extras: extras[lesson.slug] || []
      }
      // 有逐节练习模板时优先使用它；旧课程没有 practice.js，退回通用三步。
      merged.practice = practices[lesson.slug]
        ? {
            ...lesson.practice,
            ...practices[lesson.slug],
            title: cleanPracticeTitle(practices[lesson.slug].title)
          }
        : makePractice(merged)
      return merged
    })

    if (!course.id || !course.title) throw new Error(`${entry.name}: course.js 缺少 id/title`)
    if (lessons.length === 0) throw new Error(`${entry.name}: lessons.js 为空`)

    const slugs = new Set()
    for (const lesson of lessons) {
      if (!lesson.slug || !lesson.title || !lesson.code?.source) {
        throw new Error(`${entry.name}: 课程缺少 slug/title/code.source`)
      }
      if (slugs.has(lesson.slug)) throw new Error(`${entry.name}: slug 重复: ${lesson.slug}`)
      slugs.add(lesson.slug)
      if (!lesson.code.source.includes('//') && !lesson.code.source.includes('<!--')) {
        throw new Error(`${entry.name}/${lesson.slug}: 示例代码没有注释`)
      }
      for (const extra of lesson.extras) {
        if (!extra.label || !extra.source?.includes('//') && !extra.source?.includes('<!--')) {
          throw new Error(`${entry.name}/${lesson.slug}: 配套文件缺少标题或注释`)
        }
      }
    }

    courses.push({ ...course, lessons })
  }

  courses.sort((a, b) => (a.order || 99) - (b.order || 99))
  return courses
}

export { loadCourses }
