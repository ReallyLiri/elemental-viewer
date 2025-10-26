import React, { useState, useEffect, useRef } from 'react'
import TagFilterSection from './TagFilterSection'
import RegionCrop from './RegionCrop'
import StringRenderer from './StringRenderer'
import { AltoData, PageInfo } from '../types/alto'
import { parseAltoXML } from '../utils/altoParser'
import { loadXml } from '../utils/xml.ts'
import { fetchAvailablePages } from '../utils/pages'
import { toggleTriState } from '../utils/triState.ts'

const AltoViewer: React.FC = () => {
  const [altoData, setAltoData] = useState<AltoData | null>(null)
  const [visibleTags, setVisibleTags] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const [imageScale, setImageScale] = useState(1)
  const [imageDisplaySize, setImageDisplaySize] = useState({
    width: 0,
    height: 0,
  })
  const [filtersExpanded, setFiltersExpanded] = useState(true)
  const [availablePages, setAvailablePages] = useState<PageInfo[]>([])
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [regionOverride, setRegionOverride] = useState<boolean | null>(null)
  const [lineOverride, setLineOverride] = useState<boolean | null>(null)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const [focusControls, setFocusControls] = useState(true)
  const [moveMode, setMoveMode] = useState(false)

  useEffect(() => {
    loadAvailablePages()
  }, [])

  useEffect(() => {
    if (availablePages.length > 0) {
      loadAltoData(availablePages[currentPageIndex])
    }
  }, [availablePages, currentPageIndex])

  const loadAvailablePages = async () => {
    try {
      const pages = await fetchAvailablePages()
      setAvailablePages(pages)
    } catch (err) {
      setError('Failed to load available pages')
      console.error(err)
      setLoading(false)
    }
  }

  const loadAltoData = async (page: PageInfo) => {
    try {
      setLoading(true)
      const xmlDoc = await loadXml(page.xmlPath)
      const parsed = parseAltoXML(xmlDoc)

      setAltoData(parsed)
      setVisibleTags(new Set(Object.keys(parsed.tags)))
    } catch (err) {
      setError('Failed to load ALTO data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const navigateToPage = (index: number) => {
    if (index >= 0 && index < availablePages.length) {
      setCurrentPageIndex(index)
    }
  }

  const handleImageLoad = () => {
    if (imageRef.current && altoData) {
      const displayWidth = imageRef.current.clientWidth
      const displayHeight = imageRef.current.clientHeight
      const scale = displayWidth / altoData.pageWidth

      setImageScale(scale)
      setImageDisplaySize({ width: displayWidth, height: displayHeight })
    }
  }

  const toggleTag = (tagId: string) => {
    const newVisibleTags = new Set(visibleTags)
    if (newVisibleTags.has(tagId)) {
      newVisibleTags.delete(tagId)
    } else {
      newVisibleTags.add(tagId)
    }
    setVisibleTags(newVisibleTags)
  }

  const isElementVisible = (tagrefs?: string[]): boolean => {
    if (!tagrefs || tagrefs.length === 0) return true

    const hasRegionTag = tagrefs.some(
      (tagref) => altoData?.tags[tagref]?.type === 'region'
    )
    const hasLineTag = tagrefs.some(
      (tagref) => altoData?.tags[tagref]?.type === 'type'
    )

    if (hasRegionTag && regionOverride !== null) return regionOverride
    if (hasLineTag && lineOverride !== null) return lineOverride

    return tagrefs.some((tagref) => visibleTags.has(tagref))
  }

  const handleRegionOverride = () => {
    setRegionOverride(toggleTriState(regionOverride))
  }

  const handleLineOverride = () => {
    setLineOverride(toggleTriState(lineOverride))
  }

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 1.2, 5))
  }

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev / 1.2, 0.2))
  }

  const handleResetZoom = () => {
    setZoomLevel(1)
    setPanOffset({ x: 0, y: 0 })
    setMoveMode(false)
  }

  const toggleMoveMode = () => {
    setMoveMode(prev => !prev)
  }

  const handlePan = (deltaX: number, deltaY: number) => {
    setPanOffset(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY
    }))
  }

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    )
  if (error)
    return (
      <div className="flex justify-center items-center h-screen text-red-500">
        {error}
      </div>
    )
  if (!altoData)
    return (
      <div className="flex justify-center items-center h-screen">
        No data available
      </div>
    )

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-gray-100 p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">ALTO Viewer</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFocusControls(!focusControls)}
              className="text-sm text-gray-600 hover:text-gray-800 cursor-pointer"
              title="Toggle focus controls"
            >
              {focusControls ? 'Hide Focus' : 'Show Focus'}
            </button>
            <button
              onClick={() => setFiltersExpanded(!filtersExpanded)}
              className="text-sm text-gray-600 hover:text-gray-800 cursor-pointer"
              title="Toggle filters"
            >
              {filtersExpanded ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </div>

        {filtersExpanded && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-40 overflow-y-auto mb-4">
            <TagFilterSection
              title="Region Types"
              tags={Object.values(altoData.tags).filter(
                (tag) => tag.type === 'region'
              )}
              visibleTags={visibleTags}
              onToggleTag={toggleTag}
              overrideState={regionOverride}
              onToggleOverride={handleRegionOverride}
            />
            <TagFilterSection
              title="Line Types"
              tags={Object.values(altoData.tags).filter(
                (tag) => tag.type === 'type'
              )}
              visibleTags={visibleTags}
              onToggleTag={toggleTag}
              overrideState={lineOverride}
              onToggleOverride={handleLineOverride}
            />
          </div>
        )}

        {focusControls && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <button
              onClick={handleZoomOut}
              className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
              title="Zoom Out"
            >
              −
            </button>
            <span className="text-sm text-gray-600 min-w-16 text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
              title="Zoom In"
            >
              +
            </button>
            <button
              onClick={handleResetZoom}
              className="px-2 py-1 text-sm bg-white border rounded hover:bg-gray-50 cursor-pointer"
              title="Reset Zoom"
            >
              Reset
            </button>
            <button
              onClick={toggleMoveMode}
              className={`px-2 py-1 text-sm border rounded cursor-pointer ${
                moveMode
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-white hover:bg-gray-50'
              }`}
              title={moveMode ? "Exit Move Mode" : "Enter Move Mode"}
            >
              {moveMode ? "Moving" : "Move"}
            </button>
          </div>
        )}

        {availablePages.length > 0 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => navigateToPage(currentPageIndex - 1)}
              disabled={currentPageIndex === 0}
              title="Previous Page"
              className="px-2 py-1 text-sm bg-white border rounded disabled:opacity-50 cursor-pointer disabled:cursor-default"
            >
              ←
            </button>
            <span className="text-sm">
              {availablePages[currentPageIndex]?.name} ({currentPageIndex + 1}{' '}
              of {availablePages.length})
            </span>
            <button
              onClick={() => navigateToPage(currentPageIndex + 1)}
              disabled={currentPageIndex === availablePages.length - 1}
              title="Next Page"
              className="px-2 py-1 text-sm bg-white border rounded disabled:opacity-50 cursor-pointer disabled:cursor-default"
            >
              →
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 flex">
        <div className="w-1/2 relative overflow-auto bg-gray-50 p-4">
          <div
            className="relative w-full h-full flex items-center justify-center group"
            onMouseDown={(e) => {
              if (!moveMode) return

              const startX = e.clientX
              const startY = e.clientY
              const startPanX = panOffset.x
              const startPanY = panOffset.y

              const handleMouseMove = (moveEvent: MouseEvent) => {
                const deltaX = moveEvent.clientX - startX
                const deltaY = moveEvent.clientY - startY
                setPanOffset({
                  x: startPanX + deltaX,
                  y: startPanY + deltaY
                })
              }

              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove)
                document.removeEventListener('mouseup', handleMouseUp)
              }

              document.addEventListener('mousemove', handleMouseMove)
              document.addEventListener('mouseup', handleMouseUp)
            }}
            style={{
              cursor: moveMode ? 'grab' : 'default',
              outline: moveMode ? '2px solid #3b82f6' : 'none',
              outlineOffset: moveMode ? '2px' : '0'
            }}
          >
            <img
              ref={imageRef}
              src={availablePages[currentPageIndex]?.imagePath}
              alt="Page"
              className="max-w-full max-h-full w-auto h-auto"
              onLoad={handleImageLoad}
              style={{
                transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
                transformOrigin: 'top left',
              }}
            />
            <button
              onClick={() =>
                window.open(
                  availablePages[currentPageIndex]?.imagePath,
                  '_blank'
                )
              }
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-2 py-1 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="View full size"
            >
              View Full
            </button>
          </div>
        </div>

        <div className="w-1/2 relative overflow-auto bg-white p-4">
          <div
            className="relative w-full h-full flex items-center justify-center"
            onMouseDown={(e) => {
              if (!moveMode) return

              const startX = e.clientX
              const startY = e.clientY
              const startPanX = panOffset.x
              const startPanY = panOffset.y

              const handleMouseMove = (moveEvent: MouseEvent) => {
                const deltaX = moveEvent.clientX - startX
                const deltaY = moveEvent.clientY - startY
                setPanOffset({
                  x: startPanX + deltaX,
                  y: startPanY + deltaY
                })
              }

              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove)
                document.removeEventListener('mouseup', handleMouseUp)
              }

              document.addEventListener('mousemove', handleMouseMove)
              document.addEventListener('mouseup', handleMouseUp)
            }}
            style={{
              cursor: moveMode ? 'grab' : 'default',
              outline: moveMode ? '2px solid #3b82f6' : 'none',
              outlineOffset: moveMode ? '2px' : '0'
            }}
          >
            {imageDisplaySize.width > 0 && (
              <div
                className="relative bg-gray-50 border"
                style={{
                  width: `${imageDisplaySize.width}px`,
                  height: `${imageDisplaySize.height}px`,
                  transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
                  transformOrigin: 'top left',
                }}
              >
                {altoData.regions.map(
                  (region) =>
                    isElementVisible(region.tagrefs) && (
                      <RegionCrop
                        key={region.id}
                        region={region}
                        imageScale={imageScale}
                        imageDisplaySize={imageDisplaySize}
                        imageSrc={availablePages[currentPageIndex]?.imagePath}
                        tags={altoData.tags}
                      />
                    )
                )}

                {altoData.textBlocks.map((block) =>
                  block.textLines.map(
                    (line) =>
                      isElementVisible(line.tagrefs) &&
                      line.strings.map(
                        (str) =>
                          isElementVisible(str.tagrefs) && (
                            <StringRenderer
                              key={str.id}
                              stringElement={str}
                              imageScale={imageScale}
                              tags={altoData.tags}
                            />
                          )
                      )
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AltoViewer
