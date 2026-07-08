const app = getApp();
const i18n = require('../../utils/i18n');

Page({
  data: {
    isDarkMode: false,
    selectedDate: '',
    texts: {} // For storing translated UI text
  },
  
  onLoad() {
    this.setData({
      bookedDates: app.globalData.bookedDates
    });
  },

  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ 
      isDarkMode: app.globalData.isDarkMode || false,
      texts: i18n.getAll(lang) 
    });
    
  },

  getToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },
  
  onDateChange(e) {
    this.setData({
      selectedDate: e.detail.date
    });
  },
  
  goToBooking() {
  const app = getApp();
  
  // Check if user is registered
  if (!app.globalData.currentUser) {
    wx.showModal({
      title: '预约前请先完善身份',
      content: '学生/教师/职工需填写学号/工号，访客需填写手机号。',
      confirmText: '去填写',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/login/login' });
        }
      }
    });
    return;
  }
  
  // User is registered → proceed to booking
  wx.navigateTo({
    url: `/pages/booking/booking?date=${this.data.selectedDate || this.getToday()}`
  });
},

  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },
  
  goToAnnouncements() {
    wx.switchTab({
      url: '/pages/announcements/announcements'
    });
  },
   updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  }
});