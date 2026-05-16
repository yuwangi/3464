"use strict";
const common_vendor = require("../common/vendor.js");
const BASE_URL = "http://localhost:53464/api";
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = common_vendor.index.getStorageSync("token");
    common_vendor.index.request({
      url: BASE_URL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        ...options.header,
        "Authorization": token ? `Bearer ${token}` : ""
      },
      success: (res) => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve(res.data);
        } else if (res.statusCode === 401 || res.statusCode === 403) {
          const pages = getCurrentPages();
          const currentPage = pages[pages.length - 1];
          const isLoginPage = currentPage && currentPage.route === "pages/login/login";
          if (!isLoginPage) {
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userName");
            common_vendor.index.showToast({
              title: "登录已过期",
              icon: "none"
            });
            setTimeout(() => {
              common_vendor.index.reLaunch({
                url: "/pages/login/login"
              });
            }, 1e3);
          } else {
            common_vendor.index.showToast({
              title: res.data.message || "密码不正确",
              icon: "none"
            });
          }
          reject(res);
        } else {
          common_vendor.index.showToast({
            title: res.data.message || "请求失败",
            icon: "none"
          });
          reject(res);
        }
      },
      fail: (err) => {
        console.error("Request failed:", err);
        common_vendor.index.showToast({
          title: "网络错误，请检查网络或后端地址",
          icon: "none"
        });
        reject(err);
      }
    });
  });
};
exports.request = request;
