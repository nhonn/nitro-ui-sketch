/** A colour as hue, saturation, brightness and alpha, each from 0 to 1. */
export interface Hsba {
  hue: number
  saturation: number
  brightness: number
  alpha: number
}

/** Splits an `0xRRGGBBAA` colour into {@linkcode Hsba}. Grays get hue 0; black gets saturation 0. */
export function toHsba(color: number): Hsba {
  const red = ((color >>> 24) & 255) / 255
  const green = ((color >>> 16) & 255) / 255
  const blue = ((color >>> 8) & 255) / 255
  const max = Math.max(red, green, blue)
  const delta = max - Math.min(red, green, blue)
  let sector: number
  if (delta === 0) {
    sector = 0
  } else if (max === red) {
    sector = ((green - blue) / delta + 6) % 6
  } else if (max === green) {
    sector = (blue - red) / delta + 2
  } else {
    sector = (red - green) / delta + 4
  }
  return {
    hue: sector / 6,
    saturation: max === 0 ? 0 : delta / max,
    brightness: max,
    alpha: (color & 255) / 255,
  }
}

/** Packs {@linkcode Hsba} into an `0xRRGGBBAA` colour. */
export function fromHsba({ hue, saturation, brightness, alpha }: Hsba): number {
  const channel = (offset: number) => {
    const k = (offset + hue * 6) % 6
    const level = brightness - brightness * saturation * Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(level * 255)
  }
  return ((channel(5) * 256 + channel(3)) * 256 + channel(1)) * 256 + Math.round(alpha * 255)
}
