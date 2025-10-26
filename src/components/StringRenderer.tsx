import React from 'react';
import { StringElement } from '../types/alto';

interface StringRendererProps {
  stringElement: StringElement;
  imageScale: number;
}

const StringRenderer: React.FC<StringRendererProps> = ({ stringElement, imageScale }) => {
  return (
    <span
      className="absolute text-black cursor-pointer hover:bg-yellow-200 z-10"
      style={{
        left: `${stringElement.hpos * imageScale}px`,
        top: `${stringElement.vpos * imageScale}px`,
        fontSize: `${Math.max((stringElement.height || 12) * imageScale, 8)}px`,
        lineHeight: 1,
      }}
      title={`String: ${stringElement.content} (${stringElement.tagrefs?.join(', ')})`}
    >
      {stringElement.content}
    </span>
  );
};

export default StringRenderer;