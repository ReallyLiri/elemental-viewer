import { Tag } from '../types/alto'

export const getTagDisplayNames = (
  tagrefs?: string[],
  tags?: Record<string, Tag>
): string => {
  if (!tagrefs || tagrefs.length === 0 || !tags) {
    return ''
  }

  return tagrefs
    .map((tagref) => {
      const tag = tags[tagref]
      return tag ? tag.label : tagref
    })
    .join(', ')
}
