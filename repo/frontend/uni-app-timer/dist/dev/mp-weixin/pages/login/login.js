"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "login",
  setup(__props) {
    const userName = common_vendor.ref("");
    const password = common_vendor.ref("");
    const loading = common_vendor.ref(false);
    const statusBarHeight = common_vendor.ref(60);
    common_vendor.onMounted(() => {
      const menuButton = common_vendor.index.getMenuButtonBoundingClientRect();
      const sysInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = (menuButton.bottom || sysInfo.statusBarHeight + 44) + 20;
    });
    const handleLogin = async () => {
      if (!userName.value.trim()) {
        common_vendor.index.showToast({ title: "请输入姓名", icon: "none" });
        return;
      }
      if (password.value.length < 6) {
        common_vendor.index.showToast({ title: "密码不能少于6位", icon: "none" });
        return;
      }
      loading.value = true;
      try {
        const res = await utils_request.request({
          url: "/auth/mini-login",
          method: "POST",
          data: {
            name: userName.value.trim(),
            password: password.value
          }
        });
        common_vendor.index.setStorageSync("token", res.token);
        common_vendor.index.setStorageSync("userName", res.username);
        common_vendor.index.setStorageSync("userId", res.userId);
        common_vendor.index.showToast({
          title: "登录成功",
          icon: "success"
        });
        setTimeout(() => {
          common_vendor.index.reLaunch({ url: "/pages/index/index" });
        }, 1e3);
      } catch (err) {
        console.error("Login failed", err);
        if (!err || !err.statusCode) {
          common_vendor.index.showToast({
            title: "登录失败，请检查网络或稍后重试",
            icon: "none"
          });
        }
      } finally {
        loading.value = false;
      }
    };
    return (_ctx, _cache) => {
      return {
        a: userName.value,
        b: common_vendor.o(($event) => userName.value = $event.detail.value),
        c: password.value,
        d: common_vendor.o(($event) => password.value = $event.detail.value),
        e: common_vendor.o(handleLogin),
        f: loading.value,
        g: statusBarHeight.value + "px"
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/yuwangi/Documents/www/test/longmao/3464/frontend/uni-app-timer/src/pages/login/login.vue"]]);
wx.createPage(MiniProgramPage);
