import React from 'react';
import { Region } from '../types/alto';

interface RegionCropProps {
  region: Region;
  imageScale: number;
  imageDisplaySize: { width: number; height: number };
  imageSrc: string;
}

const RegionCrop: React.FC<RegionCropProps> = ({
  region,
  imageScale,
  imageDisplaySize,
  imageSrc
}) => {
  return (
    <div
      className="absolute overflow-hidden border border-gray-300"
      style={{
        left: `${region.hpos * imageScale}px`,
        top: `${region.vpos * imageScale}px`,
        width: `${region.width * imageScale}px`,
        height: `${region.height * imageScale}px`,
      }}
      title={`Region: ${region.type} (${region.tagrefs?.join(', ')})`}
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
          backgroundRepeat: 'no-repeat'
        }}
      />
    </div>
  );
};

export default RegionCrop;