"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const projects = ["龙猫OA系统", "电商平台小程序", "内部管理端UI", "其他"];
    const projectIndex = common_vendor.ref(-1);
    const project = common_vendor.ref("");
    const hours = common_vendor.ref(1);
    const content = common_vendor.ref("");
    const loading = common_vendor.ref(false);
    const currentUser = common_vendor.ref("");
    const statusBarHeight = common_vendor.ref(44);
    common_vendor.onShow(() => {
      const menuButton = common_vendor.index.getMenuButtonBoundingClientRect();
      const sysInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = (menuButton.bottom || sysInfo.statusBarHeight + 44) + 10;
      const name = common_vendor.index.getStorageSync("userName");
      const token = common_vendor.index.getStorageSync("token");
      if (!name || !token) {
        common_vendor.index.reLaunch({ url: "/pages/login/login" });
      } else {
        currentUser.value = name;
      }
    });
    const onProjectChange = (e) => {
      projectIndex.value = e.detail.value;
      project.value = projects[projectIndex.value];
    };
    const handleLogout = () => {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("userName");
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userId");
            common_vendor.index.reLaunch({ url: "/pages/login/login" });
          }
        }
      });
    };
    const submitRecord = async () => {
      if (!project.value) {
        common_vendor.index.showToast({ title: "请选择项目", icon: "none" });
        return;
      }
      if (content.value.length < 5) {
        common_vendor.index.showToast({ title: "工作内容太简单了", icon: "none" });
        return;
      }
      loading.value = true;
      try {
        await utils_request.request({
          url: "/records",
          method: "POST",
          data: {
            project: project.value,
            hours: hours.value,
            content: content.value
          }
        });
        common_vendor.index.showModal({
          title: "提交成功",
          content: "您的工时记录已成功同步到管理端！",
          showCancel: false,
          confirmColor: "#6366f1",
          success: () => {
            projectIndex.value = -1;
            project.value = "";
            hours.value = 1;
            content.value = "";
          }
        });
      } catch (err) {
        console.error("Submit failed", err);
      } finally {
        loading.value = false;
      }
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.t(currentUser.value),
        b: common_vendor.o(handleLogout),
        c: common_vendor.t(project.value || "请选择当前项目"),
        d: common_vendor.n(!project.value ? "placeholder" : ""),
        e: common_vendor.o(onProjectChange),
        f: projectIndex.value,
        g: projects,
        h: common_vendor.o(($event) => hours.value = Math.max(0.5, hours.value - 0.5)),
        i: common_vendor.t(hours.value),
        j: common_vendor.o(($event) => hours.value = Math.min(24, hours.value + 0.5)),
        k: content.value,
        l: common_vendor.o(($event) => content.value = $event.detail.value),
        m: common_vendor.o(submitRecord),
        n: loading.value,
        o: statusBarHeight.value + "px"
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/yuwangi/Documents/www/test/longmao/3464/frontend/uni-app-timer/src/pages/index/index.vue"]]);
wx.createPage(MiniProgramPage);
