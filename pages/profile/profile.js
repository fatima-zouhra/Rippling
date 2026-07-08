const app = getApp();
const i18n = require('../../utils/i18n');

Page({
  data: {
    currentUser: null,
    roleLabel: '',
    notifications: true,
    darkMode: false,
    isDarkMode: false,
    language: 'zh',
    upcomingCount: 0,
    historyCount: 0,
    texts: {}
  },
  
  onShow() {
    const user = app.globalData.currentUser;
    
    // Load user info
    if (user) {
      const labels = {
        student: '学生',
        teacher: '教师',
        staff: '职工',
        visitor: '访客'
      };
      this.setData({
        currentUser: user,
        roleLabel: labels[user.role] || ''
      });
    } else {
      this.setData({
        currentUser: null,
        roleLabel: ''
      });
    }
    const lang = app.globalData.currentLang || wx.getStorageSync('language') || 'zh';
    this.setData({
      darkMode: wx.getStorageSync('darkMode') || false,
      notifications: wx.getStorageSync('notifications') !== false,
      language: lang
    });

    this.updateTexts(lang);
    this.countBookings();
  },

  updateTexts(lang) {
    this.setData({
      texts: i18n.getAll(lang),
      language: lang
    });
  },

  countBookings() {
    const all = JSON.parse(wx.getStorageSync('bookings') || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    const upcoming = all.filter(b => b.date >= today).length;
    const history = all.filter(b => b.date < today).length;
    
    this.setData({ upcomingCount: upcoming, historyCount: history });
  },

  goToMyBookings() {
    wx.navigateTo({ url: '/pages/mybookings/mybookings' });
  },

  goToEditProfile() {
    console.log('Edit Profile button clicked!');
    wx.navigateTo({ 
      url: '/pages/editprofile/editprofile',
      fail: (err) => {
        console.error('Navigation failed:', err);
        wx.showToast({ 
          title: i18n.t('page_not_found', this.data.language) || '页面不存在', 
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
  
  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login',
      fail: (err) => {
        console.error('Navigation failed:', err);
        wx.showToast({ 
          title: i18n.t('nav_failed', this.data.language) || '页面跳转失败', 
          icon: 'none' 
        });
      }
    });
  },

  onLoad() {
    const darkMode = wx.getStorageSync('darkMode') || false;
    
    this.setData({ 
      darkMode,
      isDarkMode: darkMode 
    });
    
    if (darkMode) {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#1A1A1A'
      });
      
      setTimeout(() => {
        wx.createSelectorQuery().select('page').classList.add('dark-mode');
      }, 100);
    }
  },
  
  toggleTheme(e) {
    const darkMode = e.detail.value;
    
    wx.setStorageSync('darkMode', darkMode);
    
    wx.setNavigationBarColor({
      frontColor: darkMode ? '#ffffff' : '#000000',
      backgroundColor: darkMode ? '#1A1A1A' : '#ffffff'
    });
    
    wx.setBackgroundColor({
      backgroundColor: darkMode ? '#121212' : '#F5F5F5',
      backgroundColorTop: darkMode ? '#1A1A1A' : '#FFFFFF',
      backgroundColorBottom: darkMode ? '#1A1A1A' : '#FFFFFF'
    });
    
    if (darkMode) {
      wx.createSelectorQuery().select('page').classList.add('dark-mode');
    } else {
      wx.createSelectorQuery().select('page').classList.remove('dark-mode');
    }
    
    this.setData({ darkMode, isDarkMode: darkMode });
    
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page.setData) {
        page.setData({ isDarkMode: darkMode });
      }
    });
    
    console.log('Dark mode:', darkMode ? 'ON 🌙' : 'OFF ☀️');
  },
  
  toggleNotifications(e) {
    const notifications = e.detail.value;
    this.setData({ notifications });
    wx.setStorageSync('notifications', notifications);
  },
  changeLanguage() {
    const newLang = this.data.language === 'zh' ? 'en' : 'zh';
    app.setLanguage(newLang);
    this.setData({ language: newLang });
    
    wx.showToast({ 
      title: i18n.t(newLang === 'zh' ? 'switched_to_zh' : 'switched_to_en', newLang) || 
             (newLang === 'zh' ? '已切换为中文' : 'Switched to English'), 
      icon: 'success' 
    });
  },
  
  manageNotifications() {
    wx.openSetting();
  },
  
  viewAbout() {
    const lang = this.data.language;
    wx.showModal({
      title: i18n.t('about_us', lang),
      content: lang === 'zh' 
        ? '场地预约系统 v0.1.0\n\n为您提供便捷的场地预约服务' 
        : 'Venue Booking System v0.1.0\n\nEasy venue booking for your university',
      showCancel: false,
      confirmText: i18n.t('confirm', lang)
    });
  },
  
  logout() {
    const lang = this.data.language;
    wx.showModal({
      title: i18n.t('confirm_logout', lang) || '确认退出',
      content: i18n.t('confirm_logout_desc', lang) || '确定要退出当前账号吗？',
      confirmText: i18n.t('confirm', lang),
      cancelText: i18n.t('cancel', lang),
      success: (res) => {
        if (res.confirm) {
          app.globalData.currentUser = null; 
          wx.removeStorageSync('currentUser');
          this.setData({ 
            currentUser: null, 
            roleLabel: '',
            upcomingCount: 0,
            historyCount: 0
          });
          wx.showToast({ 
            title: i18n.t('logged_out', lang) || '已退出', 
            icon: 'success' 
          });
        }
      }
    });
  }
});