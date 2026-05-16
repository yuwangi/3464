import { createSSRApp } from "vue";
import App from "./App.vue";

// 屏蔽框架内部的已弃用警告，提升控制台整洁度
if (typeof process !== 'undefined' && process.env && process.env.UNI_PLATFORM === 'mp-weixin') {
  const originalWarn = console.warn;
  console.warn = function(...args) {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('wx.getSystemInfoSync is deprecated')) {
      return;
    }
    originalWarn.apply(console, args);
  };
}

export function createApp() {
  const app = createSSRApp(App);
  return {
    app,
  };
}
