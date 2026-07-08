const app = getApp();
const i18n = require('../../utils/i18n');

Page({
   data:{
    notifications: [],
    texts: {},
    isDarkMode: false
  },
  
  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ 
      texts: i18n.getAll(lang),
      isDarkMode: app.globalData.isDarkMode || false
    });
    
    this.loadNotifications();
    this.updateTabBadge();
  },
  
  loadNotifications() {
    const list = wx.getStorageSync('notifyList') || '[]';
    let notifications = JSON.parse(list);
    
    // ✅ Parse old content format to extract venue/time
    notifications = notifications.map(notify => {
      if (notify.venue || notify.timeSlot) {
        return notify;
      }
      const content = notify.content || '';
      // Try to extract venue (Chinese characters or words before time)
      const venueMatch = content.match(/预约\s+([^\s\d]+)/);
      const timeMatch = content.match(/(\d{2}:\d{2}[-\d{2}:\d{2}]+)/);
      const dateMatch = content.match(/(\d{4}-\d{2}-\d{2})/);
      
      return {
        ...notify,
        venue: venueMatch ? venueMatch[1].trim() : '',
        timeSlot: timeMatch ? timeMatch[1] : '',
        date: dateMatch ? dateMatch[1] : ''
      };
    });
    
    this.setData({ notifications });
  },
  
  markAsRead(e) {
    const id = e.currentTarget.dataset.id;
    const updated = this.data.notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    );
    this.setData({ notifications: updated });
    wx.setStorageSync('notifyList', JSON.stringify(updated));
    this.updateTabBadge();
  },
  
  clearAll() {
    const lang = app.globalData.currentLang || 'zh';
    
    wx.showModal({
      title: i18n.t('clear_notifications', lang),
      content: i18n.t('clear_notifications_confirm', lang),
      confirmText: i18n.t('confirm', lang),
      cancelText: i18n.t('cancel', lang),
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('notifyList', '[]');
          this.setData({ notifications: [] });
          wx.removeTabBarBadge({ index: 2 });
          wx.showToast({ title: i18n.t('cleared', lang), icon: 'success' });
        }
      }
    });
  },
  
  updateTabBadge() {
    const unreadCount = this.data.notifications.filter(n => !n.isRead).length;
    if (unreadCount > 0) {
      wx.setTabBarBadge({ index: 2, text: unreadCount > 99 ? '99+' : String(unreadCount) });
    } else {
      wx.removeTabBarBadge({ index: 2 });
    }
  },
  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  }
});