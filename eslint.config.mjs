import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

/* Next 16'da `next lint` yok; ESLint doğrudan çalışır ("lint": "eslint ."). */
export default defineConfig([
  ...nextVitals,
  {
    /* eslint-config-next 16, react-hooks 7'nin React Compiler kurallarını
       getiriyor; projede derleyici KAPALI ve yakaladıkları desenler bilinçli
       (mount sonrası senkron, render'da ref güncelleme). Derleyici açılırsa ayrı iş olarak ele alınır. */
    rules: {
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/refs': 'off',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  { files: ['scripts/**'], rules: { 'no-console': 'off' } },
  globalIgnores(['.next/**', 'drizzle/**', 'next-env.d.ts']),
]);
