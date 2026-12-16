import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus, { ElMessage } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import App from './App.vue';
import router from './router';
import { setAuthFailureHandler } from './api/client';
import { useAuthStore } from './stores/auth';
import './assets/main.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(ElementPlus, { locale: zhCn });

for (const [name, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(name, component);
}

setAuthFailureHandler(() => {
  const auth = useAuthStore(pinia);
  auth.clear();
  ElMessage.warning('登录已过期，请重新登录');
  if (router.currentRoute.value.name !== 'login') {
    router.push({
      name: 'login',
      query: { redirect: router.currentRoute.value.fullPath },
    });
  }
});

// 首屏用 httpOnly cookie 静默恢复会话，再挂载应用
(async () => {
  const auth = useAuthStore(pinia);
  await auth.restore();
  app.use(router);
  app.mount('#app');
})();
