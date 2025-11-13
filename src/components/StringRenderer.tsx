import React from 'react'
import { StringElement, Tag } from '../types/alto'
import { getTagDisplayNames } from '../utils/tagUtils'

interface StringRendererProps {
  stringElement: StringElement
  imageScale: number
  tags: Record<string, Tag>
}

const MIN_FONT_SIZE_PX = 4

const StringRenderer: React.FC<StringRendererProps> = ({
  stringElement,
  imageScale,
  tags,
}) => {
  return (
    <span
      className="absolute text-black hover:bg-yellow-200 z-10"
      style={{
        left: `${stringElement.hpos * imageScale}px`,
        top: `${stringElement.vpos * imageScale}px`,
        height: stringElement.height * imageScale,
        paddingTop: stringElement.height * imageScale * 0.3,
        fontSize: `${Math.max(stringElement.height * imageScale * 0.7, MIN_FONT_SIZE_PX)}px`,
        lineHeight: 1,
      }}
      title={`String: ${stringElement.content} (${getTagDisplayNames(stringElement.tagrefs, tags)})`}
      data-tagrefs={stringElement.tagrefs?.join(' ') || ''}
      data-xml-tag={stringElement.xmlNodeInfo?.tagName || ''}
      data-xml-id={stringElement.xmlNodeInfo?.attributes.ID || ''}
      data-xml-parent-line={stringElement.xmlNodeInfo?.parentLineId || ''}
      data-xml-parent-block={stringElement.xmlNodeInfo?.parentBlockId || ''}
      data-xml-attributes={
        stringElement.xmlNodeInfo
          ? JSON.stringify(stringElement.xmlNodeInfo.attributes)
          : ''
      }
    >
      {stringElement.content}
    </span>
  )
}

export default StringRenderer
