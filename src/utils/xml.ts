export const loadXml = async (filePath: string): Promise<Document> => {
  const response = await fetch(filePath)
  const xmlText = await response.text()
  const parser = new DOMParser()
  return parser.parseFromString(xmlText, 'text/xml')
}
