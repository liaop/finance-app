import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        if (
          warning.code === 'COMMENT_ANCHOR_NOT_FOUND' ||
          (warning.message &&
            warning.message.includes('contains an annotation that'))
        ) {
          return;
        }
        warn(warning);
      },
    },
  },
  plugins: [
    vue(),
    // 自动导入 Vue 相关 API，如 ref, reactive 等
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    // 自动导入 Vue 组件，包括 Element Plus 组件
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  resolve: {
    alias: {
      // 将 '@' 指向项目根目录下的 'src' 文件夹
      '@': path.resolve(__dirname, './src'), // [reference:3][reference:4]
      // 你还可以配置其他别名，例如：
      // '@components': path.resolve(__dirname, './src/components'), // [reference:5]
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:80',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), // /api/user → /user
      },
    }
  },
  noExternal: [
    '@microsoft/applicationinsights-web',
    '@microsoft/applicationinsights-core-js',
    '@microsoft/applicationinsights-react-js',
  ],
})