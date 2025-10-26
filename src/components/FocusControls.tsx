import React from 'react'

interface FocusControlsProps {
  zoomLevel: number
  moveMode: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
  onToggleMoveMode: () => void
}

const FocusControls: React.FC<FocusControlsProps> = ({
  zoomLevel,
  moveMode,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleMoveMode,
}) => {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onZoomOut}
        className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
        title="Zoom Out"
      >
        −
      </button>
      <span className="text-sm text-gray-600 min-w-10 text-center">
        {Math.round(zoomLevel * 100)}%
      </span>
      <button
        onClick={onZoomIn}
        className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
        title="Zoom In"
      >
        +
      </button>
      <button
        onClick={onResetZoom}
        className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
        title="Reset Zoom"
      >
        Reset
      </button>
      <button
        onClick={onToggleMoveMode}
        className={`px-2 py-1 text-sm border rounded cursor-pointer ${
          moveMode
            ? 'bg-blue-500 text-white hover:bg-blue-600'
            : 'bg-white hover:bg-gray-50'
        }`}
        title={moveMode ? 'Exit Move Mode' : 'Enter Move Mode'}
      >
        {moveMode ? 'Moving' : 'Move'}
      </button>
    </div>
  )
}

export default FocusControls
