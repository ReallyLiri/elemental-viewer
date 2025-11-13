import React from 'react'
import { Region, Tag } from '../types/alto'
import { createCroppedImage } from '../utils/crop.ts'
import { getTagDisplayNames } from '../utils/tagUtils'

interface RegionCropProps {
  region: Region
  imageScale: number
  imageDisplaySize: { width: number; height: number }
  imageSrc: string
  tags: Record<string, Tag>
}

const RegionCrop: React.FC<RegionCropProps> = ({
  region,
  imageScale,
  imageDisplaySize,
  imageSrc,
  tags,
}) => {
  const handleViewFull = async () => {
    try {
      await createCroppedImage(
        imageSrc,
        region.hpos,
        region.vpos,
        region.width,
        region.height
      )
    } catch (error) {
      console.error('Failed to create cropped image:', error)
    }
  }

  return (
    <div
      className="absolute overflow-hidden border border-gray-300 group"
      style={{
        left: `${region.hpos * imageScale}px`,
        top: `${region.vpos * imageScale}px`,
        width: `${region.width * imageScale}px`,
        height: `${region.height * imageScale}px`,
      }}
      title={`Region: ${region.type} (${getTagDisplayNames(region.tagrefs, tags)})`}
      data-tagrefs={region.tagrefs?.join(' ') || ''}
      data-xml-tag={region.xmlNodeInfo?.tagName || ''}
      data-xml-id={region.xmlNodeInfo?.attributes.ID || ''}
      data-xml-parent={region.xmlNodeInfo?.parentId || ''}
      data-xml-attributes={
        region.xmlNodeInfo ? JSON.stringify(region.xmlNodeInfo.attributes) : ''
      }
    >
      <div
        className="absolute"
        style={{
          left: `${-region.hpos * imageScale}px`,
          top: `${-region.vpos * imageScale}px`,
          width: `${imageDisplaySize.width}px`,
          height: `${imageDisplaySize.height}px`,
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: `${imageDisplaySize.width}px ${imageDisplaySize.height}px`,
          backgroundPosition: '0 0',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <button
        onClick={handleViewFull}
        className="absolute top-1 right-1 bg-black bg-opacity-50 text-white px-1 py-0.5 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        title="View cropped region full size"
      >
        ⤴
      </button>
    </div>
  )
}

export default RegionCrop
