// NOAA General Solar Position Calculations, non-leap year in EDT.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
// Result points toward the sun in Bloomington's east, up, south frame.
export function solarDirection(hour: number, day = 127) {
  const rad = Math.PI / 180
  const lat = 39.1666 * rad,
    lon = -86.5265
  const g = ((2 * Math.PI) / 365) * (day - 1 + (hour - 12) / 24)
  const { sin, cos } = Math
  const equation =
    229.18 * (0.000075 + 0.001868 * cos(g) - 0.032077 * sin(g) - 0.014615 * cos(2 * g) - 0.040849 * sin(2 * g))
  const dec =
    0.006918 -
    0.399912 * cos(g) +
    0.070257 * sin(g) -
    0.006758 * cos(2 * g) +
    0.000907 * sin(2 * g) -
    0.002697 * cos(3 * g) +
    0.00148 * sin(3 * g)
  const angle = (hour * 15 + equation / 4 + lon + 60 - 180) * rad
  return [
    -cos(dec) * sin(angle),
    sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(angle),
    sin(lat) * cos(dec) * cos(angle) - cos(lat) * sin(dec),
  ] as const
}
