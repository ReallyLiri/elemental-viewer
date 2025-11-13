export interface StringElement {
  id: string;
  content: string;
  hpos: number;
  vpos: number;
  width: number;
  height: number;
  wc?: number;
  tagrefs?: string[];
  xmlNodeInfo?: {
    tagName: string;
    attributes: Record<string, string>;
    parentLineId: string;
    parentBlockId: string;
  };
}

export interface TextLine {
  id: string;
  hpos: number;
  vpos: number;
  width: number;
  height: number;
  baseline?: string;
  tagrefs?: string[];
  strings: StringElement[];
}

export interface TextBlock {
  id: string;
  hpos?: number;
  vpos?: number;
  width?: number;
  height?: number;
  tagrefs?: string[];
  textLines: TextLine[];
}

export interface Region {
  id: string;
  hpos: number;
  vpos: number;
  width: number;
  height: number;
  tagrefs?: string[];
  type: string;
  xmlNodeInfo?: {
    tagName: string;
    attributes: Record<string, string>;
    parentId?: string;
  };
}

export interface Tag {
  id: string;
  label: string;
  description: string;
  type: string;
}

export interface AltoData {
  pageWidth: number;
  pageHeight: number;
  imageName: string;
  tags: Record<string, Tag>;
  textBlocks: TextBlock[];
  regions: Region[];
  imageInfo?: {
    xmlNodeInfo?: {
      tagName: string;
      attributes: Record<string, string>;
      parentId?: string;
    };
  };
}

export interface PageInfo {
  name: string;
  imagePath: string;
  xmlPath: string;
}