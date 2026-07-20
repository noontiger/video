import { defineConfig } from 'astro/config';

// base '/video' serves the site at https://noontiger.github.io/video/
export default defineConfig({
  site: 'https://noontiger.github.io',
  base: '/video',
  output: 'static',
  trailingSlash: 'ignore',
});
