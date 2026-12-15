import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const cssImport = /^import ['"][^'"]+\.css['"];\r?\n/gm

const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) walk(file)
    else if (file.endsWith('.d.ts')) {
      const source = readFileSync(file, 'utf8')
      const stripped = source.replace(cssImport, '')
      if (stripped !== source) writeFileSync(file, stripped)
    }
  }
}

walk(process.argv[2] ?? 'dist')
