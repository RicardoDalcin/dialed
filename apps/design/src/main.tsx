import figtree400 from '@expo-google-fonts/figtree/400Regular/Figtree_400Regular.ttf';
import figtree600 from '@expo-google-fonts/figtree/600SemiBold/Figtree_600SemiBold.ttf';
import literata300 from '@expo-google-fonts/literata/300Light/Literata_300Light.ttf';
import literata400 from '@expo-google-fonts/literata/400Regular/Literata_400Regular.ttf';
import { fonts, palette } from '@dialed/native-ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import './styles.css';

// Same family names as the app registers with expo-font, so `fonts.*` resolves.
const files: Record<string, string> = {
  [fonts.serifLight]: literata300,
  [fonts.serif]: literata400,
  [fonts.sans]: figtree400,
  [fonts.sansSemiBold]: figtree600,
};

// The page's own colors come from the palette, so the docs can't drift from it.
const root = document.documentElement;
for (const [name, hex] of Object.entries(palette)) root.style.setProperty(`--${name}`, hex);

const faces = Object.entries(files).map(([family, url]) => new FontFace(family, `url(${url})`));
await Promise.allSettled(faces.map((f) => f.load().then(() => document.fonts.add(f))));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
