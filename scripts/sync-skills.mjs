import { readFile, writeFile } from 'node:fs/promises'

const response = await fetch(process.argv[2] ?? 'https://www.loicpp.fr/skills.json', {
  signal: AbortSignal.timeout(15000)
})
if (!response.ok) throw new Error(`skills.json : HTTP ${response.status}`)

const skills = await response.json()
const sections = ['Développement', 'Bases de données', 'Outils et méthodes'].map(group => {
  const items = skills[group]
  if (!Array.isArray(items) || !items.length || !items.every(item =>
    typeof item === 'string' && item.trim() && !/[`<>@\r\n]/.test(item)
  )) throw new Error(`Compétences invalides : ${group}`)

  return `**${group}**\n\n${items.map(item => `\`${item.trim()}\``).join(' ')}`
})

const file = new URL('../README.md', import.meta.url)
const readme = await readFile(file, 'utf8')
const start = '<!-- skills:start -->'
const end = '<!-- skills:end -->'
const from = readme.indexOf(start)
const to = readme.indexOf(end)
if (from < 0 || to < from) throw new Error('Repères de compétences manquants ou inversés')

const updated = readme.slice(0, from + start.length) + '\n' + sections.join('\n\n') + '\n' + readme.slice(to)
if (updated !== readme) await writeFile(file, updated)
