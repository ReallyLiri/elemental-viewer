import { Plugin } from 'vite'
import { readdir, writeFile } from 'fs/promises'
import { join } from 'path'

interface PageInfo {
  name: string
  imagePath: string
  xmlPath: string
}

async function generatePagesIndex(resDir: string): Promise<PageInfo[]> {
  const files = await readdir(resDir)

  const imageFiles = files.filter((f) => f.match(/\.(jpg|jpeg|png)$/i))
  const xmlFiles = files.filter((f) => f.endsWith('.xml'))

  const pages: PageInfo[] = []

  for (const imageFile of imageFiles) {
    const baseName = imageFile.replace(/\.(jpg|jpeg|png)$/i, '')
    const xmlFile = xmlFiles.find((f) => f.startsWith(baseName))

    if (xmlFile) {
      pages.push({
        name: baseName,
        imagePath: `/res/${imageFile}`,
        xmlPath: `/res/${xmlFile}`,
      })
    }
  }

  pages.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true })
  )
  return pages
}

export function pageIndexerPlugin(): Plugin {
  return {
    name: 'page-indexer',
    async buildStart() {
      const resDir = join(process.cwd(), 'public/res')
      const pages = await generatePagesIndex(resDir)
      const publicDir = join(process.cwd(), 'public')
      await writeFile(
        join(publicDir, 'pages.json'),
        JSON.stringify(pages, null, 2)
      )
    },
  }
}
