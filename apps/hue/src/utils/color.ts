import { type Light, type SceneColor, type Xy } from 'types/hue.ts';

export type Rgb = [number, number, number];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

const toLinear = (value: number) =>
  value > 0.04045 ? Math.pow((value + 0.055) / 1.055, 2.4) : value / 12.92;

const toGamma = (value: number) =>
  value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;

/** CIE xy to sRGB (0–1) at full brightness, using the conversion Signify publishes for Hue. */
export const xyToRgb = ({ x, y }: Xy): Rgb => {
  const safeY = Math.max(y, 0.0001);
  const X = x / safeY;
  const Z = (1 - x - y) / safeY;

  let rgb: Rgb = [
    X * 1.656492 - 0.354851 - Z * 0.255038,
    -X * 0.707196 + 1.655397 + Z * 0.036152,
    X * 0.051713 - 0.121364 + Z * 1.01153,
  ];

  rgb = rgb.map((value) => Math.max(value, 0)) as Rgb;
  const max = Math.max(...rgb, 1e-6);
  return rgb.map((value) => clamp(toGamma(value / max))) as Rgb;
};

export const rgbToXy = ([red, green, blue]: Rgb): Xy => {
  const [r, g, b] = [red, green, blue].map(toLinear);
  const X = r * 0.664511 + g * 0.154324 + b * 0.162028;
  const Y = r * 0.283881 + g * 0.668433 + b * 0.047685;
  const Z = r * 0.000088 + g * 0.07231 + b * 0.986039;
  const sum = X + Y + Z || 1;

  return { x: Number((X / sum).toFixed(4)), y: Number((Y / sum).toFixed(4)) };
};

/** Colour temperature in mirek (1,000,000 / kelvin) to sRGB, after Tanner Helland's fit. */
export const mirekToRgb = (mirek: number): Rgb => {
  const temperature = 1_000_000 / mirek / 100;

  const red = temperature <= 66 ? 255 : 329.698727446 * Math.pow(temperature - 60, -0.1332047592);
  const green =
    temperature <= 66
      ? 99.4708025861 * Math.log(temperature) - 161.1195681661
      : 288.1221695283 * Math.pow(temperature - 60, -0.0755148492);
  const blue =
    temperature >= 66
      ? 255
      : temperature <= 19
        ? 0
        : 138.5177312231 * Math.log(temperature - 10) - 305.0447927307;

  return [red, green, blue].map((value) => clamp(value / 255)) as Rgb;
};

export const hsvToRgb = (hue: number, saturation: number, value = 1): Rgb => {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6;
    return value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [channel(5), channel(3), channel(1)];
};

export const rgbToHsv = ([red, green, blue]: Rgb) => {
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);

  let hue = 0;
  if (delta) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
  }

  return { hue: (hue * 60 + 360) % 360, saturation: max ? delta / max : 0, value: max };
};

export const toCss = ([red, green, blue]: Rgb, alpha = 1) =>
  `rgb(${Math.round(red * 255)} ${Math.round(green * 255)} ${Math.round(blue * 255)} / ${alpha})`;

const WARM_WHITE: Rgb = mirekToRgb(370);

/** What a light looks like right now, ignoring brightness. */
export const getLightRgb = (light: Light): Rgb => {
  const temperature = light.color_temperature;
  if (temperature?.mirek_valid && temperature.mirek) return mirekToRgb(temperature.mirek);
  if (light.color) return xyToRgb(light.color.xy);
  return WARM_WHITE;
};

export const getSceneColorRgb = (sceneColor: SceneColor): Rgb | null => {
  if (sceneColor.color) return xyToRgb(sceneColor.color.xy);
  if (sceneColor.color_temperature?.mirek) return mirekToRgb(sceneColor.color_temperature.mirek);
  return null;
};

/** A CSS gradient through the given colours, or a flat colour for one. */
export const toGradient = (colors: Rgb[], angle = 135) => {
  if (!colors.length) return toCss(WARM_WHITE);
  if (colors.length === 1) return toCss(colors[0]);
  return `linear-gradient(${angle}deg, ${colors.map((color) => toCss(color)).join(', ')})`;
};
