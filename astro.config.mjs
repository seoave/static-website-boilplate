import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  trailingSlash: 'always',
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-src https://challenges.cloudflare.com",
        "connect-src 'self' https://challenges.cloudflare.com",
      ],
      scriptDirective: { resources: ["'self'", 'https://challenges.cloudflare.com'] },
      styleDirective: {
        resources: [
          { resource: "'self'", kind: 'element' },
          { resource: "'unsafe-inline'", kind: 'attribute' },
        ],
      },
    },
  },
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      mdastPlugins: [{
        name: 'safe-editor-markdown',
        html(node, context) {
          context.replaceNode(node, { type: 'text', value: node.value });
        },
        link: safeDestination,
        image: safeDestination,
        definition: safeDestination,
      }],
    }),
  },
});

function safeDestination(node, context) {
  const destination = URL.parse(node.url, 'https://example.invalid/');
  if (destination && ['https:', 'http:', 'mailto:'].includes(destination.protocol)) return;
  context.replaceNode(node, { ...node, url: '#' });
}
