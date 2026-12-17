// security-base の共通設定（configs/eslint.config.base.mjs）に、このリポジトリの実行環境を足したもの。
import securityBase from './configs/eslint.config.base.mjs';
import globals from 'globals';

// ビルドなしで <script> を順に読み込むため、ファイルをまたいで共有されるグローバル。
// no-undef を切らずに、実際に使っている名前だけを宣言する。
const sharedScriptGlobals = {
  ProgressTracker: 'readonly',
  ProgressDisplay: 'readonly',
  gameProgress: 'readonly',
  getCharacterSetForAge: 'readonly',
};
// 自分でこの名前を定義しているファイル（グローバル宣言と重なると no-redeclare になる）
const definesSharedGlobals = ['shared/progress-tracker/progress-tracker.js', 'shared/character-data/character-data.js'];

export default [
  ...securityBase,
  {
    ignores: [
      'test-results/',
      'playwright-report/',
      '.serena/',
      '.kiro/',
      // vite のビルド成果物（minify 済み。ソースは element-symbol-puzzle/ の .ts）
      'element-symbol-puzzle/dist/',
      // このリポジトリには typescript / typescript-eslint を入れていない（.ts は vite でビルドするだけ）。
      // .ts は vitest のテストで確かめているため、ESLint は .js だけを対象にする。
      '**/*.ts',
    ],
  },
  {
    // サイト本体はビルドなしで <script> に読み込む素の JS。
    files: ['**/*.js'],
    ignores: definesSharedGlobals,
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...sharedScriptGlobals, module: 'readonly', require: 'readonly' },
    },
  },
  {
    files: definesSharedGlobals,
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, module: 'readonly', require: 'readonly' },
    },
  },
  {
    files: ['**/*.test.js', 'e2e/**/*.js', 'playwright.config.js', 'vitest.config.js'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node, ...globals.vitest, ...sharedScriptGlobals },
    },
  },
  {
    // ブラウザで開いて使う手動確認用スクリプト。読み込み済みのデータ・クラスを参照する。
    files: ['dev/**/*.js'],
    languageOptions: {
      globals: {
        Character: 'readonly',
        basicHiraganaData: 'readonly',
        fullHiraganaData: 'readonly',
        katakanaData: 'readonly',
        getRandomCharacters: 'readonly',
        AudioManager: 'readonly',
        BadgeSystem: 'readonly',
      },
    },
  },
];
