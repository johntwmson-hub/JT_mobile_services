import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:14322' },
  webServer: [
    {
      command: 'npm run dev -- --ignore-lock --host 127.0.0.1 --port 14322',
      url: 'http://127.0.0.1:14322/contact/',
      env: { PUBLIC_FORMSPREE_ID: 'testform' },
    },
    {
      command: 'npm run dev -- --ignore-lock --host 127.0.0.1 --port 14323',
      url: 'http://127.0.0.1:14323/contact/',
      env: { PUBLIC_FORMSPREE_ID: '' },
    },
  ],
});
