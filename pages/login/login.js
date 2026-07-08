const app = getApp();
const i18n = require('../../utils/i18n'); 

Page({
   data: {
    hasWeChatInfo: false,
    userInfo: null,
    selectedRole: '',
    inputValue: '',
    inputLabel: '',
    inputPlaceholder: '',
    canSubmit: false,
    texts: {}
   },

  onLoad() {
    const darkMode = wx.getStorageSync('darkMode') || false;
    this.setData({ isDarkMode: darkMode });
    if (darkMode) {
      wx.setNavigationBarColor({ frontColor: '#ffffff', backgroundColor: '#1A1A1A' });
    }
    
    // ✅ Load initial texts
    const lang = app.globalData.currentLang || 'zh';
    this.updateTexts(lang);
  },

  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ 
      isDarkMode: app.globalData.isDarkMode || false,
      texts: i18n.getAll(lang) 
    });
      
  },

  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  },

  // Step 1: WeChat Auth
  getWeChatProfile() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        this.setData({ hasWeChatInfo: true, userInfo: res.userInfo });
      },
      fail: () => wx.showToast({ title: i18n.t('login_cancelled', this.data.language) || '登录已取消', icon: 'none' })
    });
  },

  // Step 2: Role Selection
  selectRole(e) {
    const role = e.currentTarget.dataset.role;
    const lang = this.data.language || 'zh';
    
    this.setData({ selectedRole: role, inputValue: '' });

    // ✅ Use i18n keys for dynamic labels
    let labelKey, placeholderKey;
    
    if (role === 'student') {
      labelKey = 'label_student_id';
      placeholderKey = 'placeholder_student_id';
    } else if (role === 'teacher' || role === 'staff') {
      labelKey = 'label_staff_id';
      placeholderKey = 'placeholder_staff_id';
    } else {
      labelKey = 'label_phone';
      placeholderKey = 'placeholder_phone';
    }

    this.setData({ 
      inputLabel: i18n.t(labelKey, lang),
      inputPlaceholder: i18n.t(placeholderKey, lang)
    });
    
    this.updateCanSubmit();
  },

  onInputChange(e) {
    this.setData({ inputValue: e.detail.value });
    this.updateCanSubmit();
  },

  updateCanSubmit() {
    const { selectedRole, inputValue } = this.data;
    const hasValue = inputValue && inputValue.trim().length > 0;
    this.setData({ canSubmit: !!selectedRole && hasValue });
  },

  // Step 3: Submit & Save
  submitRegistration() {
    const { selectedRole, userInfo, inputValue, language } = this.data;
    
    if (!selectedRole || !inputValue.trim()) {
      wx.showToast({ title: i18n.t('fill_complete', language) || '请填写完整信息', icon: 'none' });
      return;
    }
    
    const user = {
      role: selectedRole,
      name: userInfo.nickName,
      avatar: userInfo.avatarUrl,
      id: inputValue.trim(),
      loginTime: new Date().toISOString()
    };

    app.globalData.currentUser = user;
    wx.setStorageSync('currentUser', JSON.stringify(user));

    wx.showToast({ title: i18n.t('success', language) || '身份已保存', icon: 'success' });
    
    setTimeout(() => {
      wx.navigateBack({ delta: 1 });
    }, 1200);
  }
});