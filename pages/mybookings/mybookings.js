const i18n = require('../../utils/i18n');
const app = getApp();

Page({
   data: {
    activeTab: 'upcoming',
    upcoming: [],
    history: [],
    texts: {}
  },

  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ texts: i18n.getAll(lang) });
    console.log('MyBookings page loaded');
    console.log('Raw booking from storage:', wx.getStorageSync('bookings'));
    this.loadBookings();
  },

  loadBookings() {
    const all = JSON.parse(wx.getStorageSync('bookings') || '[]');
    const today = new Date().toISOString().split('T')[0];
    
    // Filter and sort
    const upcoming = all
      .filter(b => b.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));
    
    const history = all
      .filter(b => b.date < today)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    this.setData({ upcoming, history });
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },

  goToBooking() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) }); 
  },

  cancelBooking(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个预约吗？',
      confirmColor: '#FF4D4F',
      success: (res) => {
        if (res.confirm) {
          // Remove from storage
          let all = JSON.parse(wx.getStorageSync('bookings') || '[]');
          all = all.filter(b => b.id !== id);
          wx.setStorageSync('bookings', JSON.stringify(all));
          
          // Also update bookedDates if needed
          const currentUser = wx.getStorageSync('currentUser');
          if (currentUser) {
            const userBookings = all.filter(b => {
              const bookingUser = JSON.parse(wx.getStorageSync('currentUser') || '{}');
              return b.bookedBy && b.bookedBy.userId === bookingUser.id;
            });
            
            const dates = [...new Set(userBookings.map(b => b.date))];
            wx.setStorageSync('bookedDates', JSON.stringify(dates));
          }
          
          wx.showToast({ title: '已取消', icon: 'success' });
          this.loadBookings();
        }
      }
    });
  }
});