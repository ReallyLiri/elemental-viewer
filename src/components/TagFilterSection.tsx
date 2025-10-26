import React from 'react'
import { Tag } from '../types/alto'
import { TriStateCheckbox } from './TriStateCheckbox'

interface TagFilterSectionProps {
  title: string
  tags: Tag[]
  visibleTags: Set<string>
  onToggleTag: (tagId: string) => void
  overrideState?: boolean | null
  onToggleOverride?: () => void
}

const TagFilterSection: React.FC<TagFilterSectionProps> = ({
  title,
  tags,
  visibleTags,
  onToggleTag,
  overrideState,
  onToggleOverride,
}) => {
  const isOverridden = overrideState !== null

  return (
    <div>
      <div className="flex items-center mb-2 gap-2">
        {onToggleOverride && (
          <TriStateCheckbox
            state={overrideState}
            onChange={onToggleOverride}
            title="Show/Hide All"
          />
        )}
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <label
            key={tag.id}
            className={`flex items-center space-x-2 text-sm ${isOverridden ? 'opacity-50' : ''}`}
          >
            <input
              type="checkbox"
              checked={visibleTags.has(tag.id)}
              onChange={() => onToggleTag(tag.id)}
              disabled={isOverridden}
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
