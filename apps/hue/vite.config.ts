import { defineViteConfig } from '../../configs/vite.config.ts';
import { huePlugin } from './server/huePlugin.ts';

export default defineViteConfig({
  // HUE_BRIDGE_FILE stores the pairing somewhere other than .bridge.json.
  plugins: [huePlugin({ configFile: process.env.HUE_BRIDGE_FILE })],
});
