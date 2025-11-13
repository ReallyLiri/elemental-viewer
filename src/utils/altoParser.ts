import {
  AltoData,
  Tag,
  TextBlock,
  TextLine,
  StringElement,
  Region,
} from '../types/alto'

export const parseAltoXML = (xmlDoc: Document): AltoData => {
  const alto = xmlDoc.querySelector('alto')
  if (!alto) {
    throw new Error('Invalid ALTO XML')
  }

  const page = alto.querySelector('Page')
  if (!page) throw new Error('No Page element found')

  const pageWidth = parseInt(page.getAttribute('WIDTH') || '0')
  const pageHeight = parseInt(page.getAttribute('HEIGHT') || '0')

  const sourceImage = alto.querySelector('sourceImageInformation fileName')
  const imageName = sourceImage?.textContent || 'page_001.jpg'

  const sourceImageInfo = alto.querySelector('sourceImageInformation')
  const imageInfo = sourceImageInfo
    ? {
        xmlNodeInfo: {
          tagName: sourceImageInfo.tagName,
          attributes: Array.from(sourceImageInfo.attributes).reduce(
            (acc, attr) => {
              acc[attr.name] = attr.value
              return acc
            },
            {} as Record<string, string>
          ),
          parentId: sourceImageInfo.parentElement?.getAttribute('ID') || '',
        },
      }
    : undefined

  const tags: Tag[] = Array.from(alto.querySelectorAll('Tags OtherTag')).map(
    (tag) => ({
      id: tag.getAttribute('ID') || '',
      label: tag.getAttribute('LABEL') || '',
      description: tag.getAttribute('DESCRIPTION') || '',
      type: tag.getAttribute('TYPE') || '',
    })
  )

  const textBlocks: TextBlock[] = Array.from(
    alto.querySelectorAll('TextBlock')
  ).map((block) => {
    const textLines: TextLine[] = Array.from(
      block.querySelectorAll('TextLine')
    ).map((line) => {
      const strings: StringElement[] = Array.from(
        line.querySelectorAll('String')
      ).map((str) => {
        const parentLine = str.closest('TextLine')
        const lineTagrefs = parentLine
          ? (parentLine.getAttribute('TAGREFS') || '')
              .split(' ')
              .filter(Boolean)
          : []

        return {
          id: str.getAttribute('ID') || '',
          content: str.getAttribute('CONTENT') || '',
          hpos: parseInt(str.getAttribute('HPOS') || '0'),
          vpos: parseInt(str.getAttribute('VPOS') || '0'),
          width: parseInt(str.getAttribute('WIDTH') || '0'),
          height: parseInt(str.getAttribute('HEIGHT') || '0'),
          wc: parseFloat(str.getAttribute('WC') || '0'),
          tagrefs: lineTagrefs,
          xmlNodeInfo: {
            tagName: str.tagName,
            attributes: Array.from(str.attributes).reduce(
              (acc, attr) => {
                acc[attr.name] = attr.value
                return acc
              },
              {} as Record<string, string>
            ),
            parentLineId: parentLine?.getAttribute('ID') || '',
            parentBlockId: str.closest('TextBlock')?.getAttribute('ID') || '',
          },
        }
      })

      return {
        id: line.getAttribute('ID') || '',
        hpos: parseInt(line.getAttribute('HPOS') || '0'),
        vpos: parseInt(line.getAttribute('VPOS') || '0'),
        width: parseInt(line.getAttribute('WIDTH') || '0'),
        height: parseInt(line.getAttribute('HEIGHT') || '0'),
        baseline: line.getAttribute('BASELINE') || undefined,
        tagrefs: (line.getAttribute('TAGREFS') || '')
          .split(' ')
          .filter(Boolean),
        strings,
      }
    })

    return {
      id: block.getAttribute('ID') || '',
      hpos: parseInt(block.getAttribute('HPOS') || '0'),
      vpos: parseInt(block.getAttribute('VPOS') || '0'),
      width: parseInt(block.getAttribute('WIDTH') || '0'),
      height: parseInt(block.getAttribute('HEIGHT') || '0'),
      tagrefs: (block.getAttribute('TAGREFS') || '').split(' ').filter(Boolean),
      textLines,
    }
  })

  // Get set of region type tag IDs for filtering
  const regionTypeIds = new Set(
    tags.filter((tag) => tag.type === 'region').map((tag) => tag.id)
  )

  // Find all elements with TAGREFS that have region type tags (not line type tags)
  const regions: Region[] = Array.from(alto.querySelectorAll('[TAGREFS]'))
    .map((element) => {
      const tagrefs = (element.getAttribute('TAGREFS') || '')
        .split(' ')
        .filter(Boolean)
      // Only include elements that reference region type tags
      const hasRegionTags = tagrefs.some((tagref) => regionTypeIds.has(tagref))

      if (
        hasRegionTags &&
        element.getAttribute('HPOS') &&
        element.getAttribute('VPOS')
      ) {
        return {
          id: element.getAttribute('ID') || '',
          hpos: parseInt(element.getAttribute('HPOS') || '0'),
          vpos: parseInt(element.getAttribute('VPOS') || '0'),
          width: parseInt(element.getAttribute('WIDTH') || '0'),
          height: parseInt(element.getAttribute('HEIGHT') || '0'),
          tagrefs,
          type: element.tagName,
          xmlNodeInfo: {
            tagName: element.tagName,
            attributes: Array.from(element.attributes).reduce(
              (acc, attr) => {
                acc[attr.name] = attr.value
                return acc
              },
              {} as Record<string, string>
            ),
            parentId: element.parentElement?.getAttribute('ID') || '',
          },
        }
      }
      return null
    })
    .filter(Boolean) as Region[]

  const usedTagIds = new Set<string>()

  textBlocks.forEach((block) => {
    block.tagrefs?.forEach((tagref) => usedTagIds.add(tagref))
    block.textLines.forEach((line) => {
      line.tagrefs?.forEach((tagref) => usedTagIds.add(tagref))
      line.strings.forEach((str) => {
        str.tagrefs?.forEach((tagref) => usedTagIds.add(tagref))
      })
    })
  })

  regions.forEach((region) => {
    region.tagrefs?.forEach((tagref) => usedTagIds.add(tagref))
  })

  const filteredTags = tags.filter((tag) => usedTagIds.has(tag.id))
  const tagsRecord = filteredTags.reduce(
    (acc, tag) => {
      acc[tag.id] = tag
      return acc
    },
    {} as Record<string, Tag>
  )

  return {
    pageWidth,
    pageHeight,
    imageName,
    tags: tagsRecord,
    textBlocks,
    regions,
    imageInfo,
  }
}
