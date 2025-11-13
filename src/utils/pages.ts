import { PageInfo } from '../types/alto'

export const fetchAvailablePages = async (): Promise<PageInfo[]> => {
  const response = await fetch('/pages.json')
  if (!response.ok) {
    throw new Error('Failed to fetch available pages')
  }
  return response.json()
}
