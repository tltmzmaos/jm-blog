import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';

import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkMark from './src/plugins/remark-mark.mjs';
import rehypeImageAttrs from './src/plugins/rehype-image-attrs.mjs';
import rehypeTableWrap from './src/plugins/rehype-table-wrap.mjs';

export default defineConfig({
  site: 'https://jongmin.me',
  base: '/',
  // Pages are built as folders (/posts/x/index.html), and GitHub Pages
  // redirects /posts/x to /posts/x/. Links with the slash skip that hop,
  // and the dev server 404s on any link that forgets it.
  trailingSlash: 'always',
  // Removed posts point to the closest post still up, so old links don't 404.
  redirects: {
    '/posts/dev/ai-dev-experience-after-job-change/':
      '/posts/dev/team-ai-observations/',
  },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      // Both GitHub themes are emitted: the light colors inline, the dark ones
      // as --shiki-dark variables that the .dark class switches to (see
      // PostLayout). The "default" pair is GitHub's current one; its token
      // colors hold 4.5:1 on the code background where the older pair doesn't.
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
      wrap: true,
    },
    // Astro 7 defaults to the Satteri processor; remark-math / rehype-katex are
    // unified plugins, so the unified processor stays opt-in here.
    processor: unified({
      remarkPlugins: [remarkMath, remarkMark],
      rehypePlugins: [rehypeKatex, rehypeImageAttrs, rehypeTableWrap],
    }),
  },
  vite: {
    build: {
      rollupOptions: {
        output: {
          // Rolldown requires a function here; object form is no longer accepted.
          manualChunks(id) {
            // Separate vendor chunks for better caching
            if (id.includes('node_modules/fuse.js')) return 'vendor-utils';
          },
        },
      },
      cssMinify: true,
    },
    ssr: {
      noExternal: ['katex'],
    },
  },
  build: {
    inlineStylesheets: 'auto',
  },
  output: 'static',
  compressHTML: true,
});
