const app = getApp();
const i18n = require('../../utils/i18n');

Page({
   data:{
    currentUser: null,
    phone: '',
    roleIdLabel: '',
    texts: {} 
  },

  onLoad() {
    const user = app.globalData.currentUser;
    if (!user) {
      wx.redirectTo({ url: '/pages/login/login' });
      return;
    }

    const lang = app.globalData.currentLang || 'zh';
    const roleLabels = {
      zh: { student: '学号', teacher: '工号', staff: '工号', visitor: '手机号' },
      en: { student: 'Student ID', teacher: 'Staff ID', staff: 'Staff ID', visitor: 'Phone' }
    };

    this.setData({
      currentUser: user,
      phone: user.phone || '',
      roleIdLabel: roleLabels[lang][user.role] || 'ID'
    });
  },

  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ texts: i18n.getAll(lang) });
  },
  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  },

  onNameInput(e) {
    this.setData({ 'currentUser.name': e.detail.value });
  },

  onIdInput(e) {
    this.setData({ 'currentUser.id': e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  changeAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ 'currentUser.avatar': res.tempFilePaths[0] });
      }
    });
  },

  saveProfile() {
    const { currentUser, phone } = this.data;

    if (!currentUser.name || currentUser.name.trim() === '') {
      wx.showToast({ title: i18n.t('enter_name', this.data.language) || '请输入姓名', icon: 'none' });
      return;
    }

    if (!currentUser.id || currentUser.id.trim() === '') {
      wx.showToast({ title: `${i18n.t('enter_id_prefix', this.data.language)}${this.data.roleIdLabel}`, icon: 'none' });
      return;
    }

    const updatedUser = {
      ...currentUser,
      phone: phone || null,
      updatedAt: new Date().toISOString()
    };

    app.globalData.currentUser = updatedUser;
    wx.setStorageSync('currentUser', JSON.stringify(updatedUser));

    wx.showToast({ title: i18n.t('save_changes', this.data.language) || '保存成功', icon: 'success' });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  }
});