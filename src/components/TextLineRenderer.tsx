import React from 'react'
import { TextLine, Tag } from '../types/alto'
import { getTagDisplayNames } from '../utils/tagUtils'

interface TextLineRendererProps {
  line: TextLine
  imageScale: number
  tags: Record<string, Tag>
}

const TextLineRenderer: React.FC<TextLineRendererProps> = ({
  line,
  imageScale,
  tags,
}) => {
  return (
    <div
      className="absolute border border-emerald-500 border-dashed bg-emerald-100/10 z-[5]"
      style={{
        left: `${line.hpos * imageScale}px`,
        top: `${line.vpos * imageScale}px`,
        width: `${line.width * imageScale}px`,
        height: `${line.height * imageScale}px`,
      }}
      title={`TextLine: ${line.id} (${getTagDisplayNames(line.tagrefs, tags)})`}
      data-tagrefs={line.tagrefs?.join(' ') || ''}
    />
  )
}

export default TextLineRenderer
