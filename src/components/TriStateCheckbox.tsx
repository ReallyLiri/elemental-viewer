import React from 'react'

interface TriStateCheckboxProps {
  state: boolean | null
  onChange: () => void
  label?: string
  title?: string
}

export const TriStateCheckbox: React.FC<TriStateCheckboxProps> = ({
  state,
  onChange,
  label,
  title,
}) => {
  return (
    <label className="flex items-center space-x-1 text-xs">
      <input
        type="checkbox"
        checked={state === true}
        ref={(el) => {
          if (el) {
            el.indeterminate = state === null
          }
        }}
        onChange={onChange}
        className="form-checkbox"
        title={title}
      />
      {label && <span>{label}</span>}
    </label>
  )
}
