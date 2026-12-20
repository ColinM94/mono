import { defineViteConfig } from '../../configs/vite.config.ts';

export default defineViteConfig({
  css: {
    preprocessorOptions: {
      scss: {
        // Every Avalon SCSS module uses `vars.` without importing it.
        additionalData: `@use "styles/vars.scss";\n`,
      },
    },
  },
});
