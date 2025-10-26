export const createCroppedImage = (
  imageSrc: string,
  x: number,
  y: number,
  width: number,
  height: number
): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        if (!ctx) {
          reject(new Error('Failed to get canvas context'))
          return
        }

        canvas.width = width
        canvas.height = height

        ctx.drawImage(img, x, y, width, height, 0, 0, width, height)

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            window.open(url, '_blank')
            setTimeout(() => URL.revokeObjectURL(url), 1000)
            resolve()
          } else {
            reject(new Error('Failed to create blob'))
          }
        }, 'image/png')
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = imageSrc
    } catch (error) {
      reject(error)
    }
  })
}
