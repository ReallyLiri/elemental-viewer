import React from 'react'
import { Tag } from '../types/alto'

interface TagFilterSectionProps {
  title: string
  tags: Tag[]
  visibleTags: Set<string>
  onToggleTag: (tagId: string) => void
}

const TagFilterSection: React.FC<TagFilterSectionProps> = ({
  title,
  tags,
  visibleTags,
  onToggleTag,
}) => {
  return (
    <div>
      <h3 className="text-sm font-semibold mb-2 text-gray-700">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <label key={tag.id} className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={visibleTags.has(tag.id)}
              onChange={() => onToggleTag(tag.id)}
              className="form-checkbox"
            />
            <span
              className="truncate"
              title={`${tag.description}: ${tag.label}`}
            >
              {tag.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}

export default TagFilterSection
