import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { PixelRatio, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { fieldSpecs, type FieldId } from '../textures/fields';
import { decorative } from './decorative';

// The CPU engine warps the grid forward (grid point → screen). A shader runs per
// pixel, so it goes backwards (screen → grid): undo the swirl exactly, undo the
// noise with one fixed-point step (x = P − D(P); more steps break the shapes up
// where the warp folds), then read the cell parity. Supports `noise` (simplex,
// fbm) followed by `swirl`: what the timer field uses. SkSL has no integer bit
// ops, so the noise hash differs from the engine's: the field matches the still
// version in character, not cell for cell.
const SKSL = `
uniform float2 art;
uniform float coverScale;
uniform float2 coverOffset;
uniform float pxScale;
uniform float4 colA;
uniform float4 colB;
uniform float2 grid;
uniform float2 offset;
uniform float rotation;
uniform float nScale;
uniform float nAmp;
uniform float nWarp;
uniform float nOctaves;
uniform float nLac;
uniform float nGain;
uniform float nSeed;
uniform float2 swC;
uniform float swR;
uniform float swS;
uniform float steps;

const float F2 = 0.3660254038;
const float G2 = 0.2113248654;

float hash12(float2 p) {
  float3 p3 = fract(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float corner(float2 i, float2 d) {
  float t = 0.5 - dot(d, d);
  if (t < 0.0) return 0.0;
  float h = hash12(i + nSeed * float2(17.13, 59.71));
  float a = floor(h * 8.0) * 0.7853981634;
  t *= t;
  return t * t * dot(float2(cos(a), sin(a)), d);
}

float simplex(float2 p) {
  float s = (p.x + p.y) * F2;
  float2 i = floor(p + s);
  float t = (i.x + i.y) * G2;
  float2 x0 = p - (i - t);
  float2 i1 = x0.x > x0.y ? float2(1.0, 0.0) : float2(0.0, 1.0);
  float2 x1 = x0 - i1 + G2;
  float2 x2 = x0 - 1.0 + 2.0 * G2;
  return 70.0 * (corner(i, x0) + corner(i + i1, x1) + corner(i + 1.0, x2));
}

float fbm(float2 p) {
  float sum = 0.0;
  float amp = 1.0;
  float freq = 1.0;
  float norm = 0.0;
  for (int o = 0; o < 4; o++) {
    if (float(o) >= nOctaves) break;
    sum += simplex(p * freq + float(o) * float2(17.31, 9.73)) * amp;
    norm += amp;
    amp *= nGain;
    freq *= nLac;
  }
  return sum / norm;
}

float2 disp(float2 x) {
  float2 p = x * nScale;
  if (nWarp > 0.0) {
    float qx = fbm(p + float2(271.3, 131.7));
    float qy = fbm(p - float2(131.7, 271.3));
    p += nWarp * float2(qx, qy);
  }
  return float2(fbm(p + float2(131.7, 0.0)), fbm(p + float2(0.0, 271.3))) * nAmp;
}

half4 main(float2 xy) {
  float2 P = (xy - coverOffset) / coverScale;

  float2 d = P - swC;
  float r = length(d);
  if (r < swR) {
    float t = 1.0 - r / swR;
    float a = -swS * t * t;
    float c = cos(a);
    float s = sin(a);
    P = swC + float2(d.x * c - d.y * s, d.x * s + d.y * c);
  }

  float2 x = P;
  for (int k = 0; k < 4; k++) {
    if (float(k) >= steps) break;
    x = P - disp(x);
  }

  float2 ctr = art * 0.5;
  float2 dd = x - ctr;
  float co = cos(rotation);
  float si = sin(rotation);
  float2 l = float2(dd.x * co + dd.y * si, -dd.x * si + dd.y * co);
  float2 cell = art / grid;
  float2 g = (l + ctr) / cell - offset;
  float odd = mod(floor(g.x) + floor(g.y), 2.0);

  // Distance to the nearest cell edge in physical pixels, for a 1px antialiased edge.
  float2 e = abs(g - floor(g + 0.5)) * cell * pxScale;
  float own = clamp(0.5 + min(e.x, e.y), 0.5, 1.0);
  float4 mine = odd > 0.5 ? colB : colA;
  float4 other = odd > 0.5 ? colA : colB;
  return half4(mix(other, mine, own));
}
`;

const effect = Skia.RuntimeEffect.Make(SKSL);
if (!effect) console.warn('CheckerField: shader failed to compile');

const DEG = Math.PI / 180;

function rgba(hex: string): number[] {
  const n = parseInt(hex.slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

export type CheckerFieldProps = {
  /** An animated field from `textures/fields.json`. */
  id: FieldId;
  /** Drift while true. Under Reduce Motion it never drifts. */
  running?: boolean;
};

/**
 * A full-bleed checker that drifts slowly: the grid slides and the swirl
 * breathes. Drawn by a GPU shader, so the JS thread does no work per frame.
 * Fills its parent; decorative. On web it draws a still frame instead.
 */
export function CheckerField({ id, running = true }: CheckerFieldProps) {
  const pattern = fieldSpecs[id];
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
  };

  const reduceMotion = useReducedMotion();
  const t = useSharedValue(0);
  const frame = useFrameCallback((info) => {
    t.value += Math.min(info.timeSincePreviousFrame ?? 16, 100) / 1000;
  }, false);
  const animate = running && !reduceMotion;
  useEffect(() => {
    frame.setActive(animate);
  }, [animate, frame]);

  const { width: aw, height: ah } = pattern.size;
  const noise = pattern.distortions.find((d) => d.type === 'noise');
  const swirl = pattern.distortions.find((d) => d.type === 'swirl');
  const unit = Math.min(aw, ah);
  const cell = Math.sqrt((aw / pattern.grid.columns) * (ah / pattern.grid.rows));
  const s = size.w ? Math.max(size.w / aw, size.h / ah) : 1;
  const ox = (size.w - aw * s) / 2;
  const oy = (size.h - ah * s) / 2;
  const pxScale = s * PixelRatio.get();
  const colA = rgba(pattern.colors.a);
  const colB = rgba(pattern.colors.b);

  const uniforms = useDerivedValue(() => {
    const time = t.value;
    return {
      art: [aw, ah],
      coverScale: s,
      coverOffset: [ox, oy],
      pxScale,
      colA,
      colB,
      grid: [pattern.grid.columns, pattern.grid.rows],
      offset: [pattern.grid.offset[0] + time * 0.04, pattern.grid.offset[1] + time * 0.09],
      rotation: pattern.grid.rotation * DEG,
      nScale: noise ? noise.frequency / unit : 0,
      nAmp: noise ? noise.amplitude * cell : 0,
      nWarp: noise ? noise.warp : 0,
      nOctaves: noise ? Math.max(1, Math.min(4, Math.round(noise.octaves))) : 1,
      nLac: noise ? noise.lacunarity : 2,
      nGain: noise ? noise.gain : 0.5,
      nSeed: noise ? noise.seed : 0,
      swC: swirl ? [swirl.center[0] * aw, swirl.center[1] * ah] : [0, 0],
      swR: swirl ? swirl.radius * unit : 0,
      swS: swirl ? (swirl.strength + Math.sin(time * 0.5) * 50) * DEG : 0,
      steps: 1,
    };
  }, [s, ox, oy, pxScale, pattern]);

  return (
    <View {...decorative} style={[StyleSheet.absoluteFill, { pointerEvents: 'none', backgroundColor: pattern.colors.a }]} onLayout={onLayout}>
      {effect && size.w > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Fill>
            <Shader source={effect} uniforms={uniforms} />
          </Fill>
        </Canvas>
      ) : null}
    </View>
  );
}
