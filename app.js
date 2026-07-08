const i18n = require('./utils/i18n');

App({
  globalData: {
    darkMode: false,
    currentUser: null,  // { role: 'student' | 'teacher' | 'staff' | 'visitor', name: '' }
    venues: [
      { id: 1, name: '大厅', capacity: 30 },
      { id: 2, name: '二楼会议室', capacity: 20 },
      { id: 3, name: '阁间', capacity: 10 }
    ],
    timeSlots: [
      '09:00-11:00',
      '11:00-13:00',
      '14:00-16:00',
      '16:00-18:00',
      '19:00-21:00'
    ],
    bookedDates: [], // Will load from storage
    currentLang: 'zh' 
  },
  
  onLaunch() {
    const user = wx.getStorageSync('currentUser');
    if (user) this.globalData.currentUser = JSON.parse(user);

    const savedLang = wx.getStorageSync('language') || 'zh';
    this.globalData.currentLang = savedLang;

    const bookedDates = wx.getStorageSync('bookedDates');
    if (bookedDates) {
      this.globalData.bookedDates = JSON.parse(bookedDates);
    }
    const darkMode = wx.getStorageSync('darkMode') || false;
    // this.setDarkMode(darkMode, false); 
  },

  // Helper: Check if user gets coffee/pastries
  isInternalUser() {
    const role = this.globalData.currentUser?.role;
    return ['student', 'teacher', 'staff'].includes(role);
  },

  setUserRole(role, name) {
    const user = { role, name: name || '用户', loginTime: new Date().toISOString() };
    this.globalData.currentUser = user;
    wx.setStorageSync('currentUser', JSON.stringify(user));
  },

  setLanguage(lang) {
    this.globalData.currentLang = lang;
    wx.setStorageSync('language', lang);
    
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page.updateTexts) {
        page.updateTexts(lang);
      }
    });
  },

  saveBooking(booking) {
    const bookings = wx.getStorageSync('bookings') || '[]';
    const bookingsList = JSON.parse(bookings);
    bookingsList.push(booking);
    wx.setStorageSync('bookings', JSON.stringify(bookingsList));
    // Update booked dates
    if (!this.globalData.bookedDates.includes(booking.date)) {
      this.globalData.bookedDates.push(booking.date);
      wx.setStorageSync('bookedDates', JSON.stringify(this.globalData.bookedDates));
    }
  },
  
  getBookings() {
    const bookings = wx.getStorageSync('bookings') || '[]';
    return JSON.parse(bookings);
  },
  
  generateAnnouncement(booking) {
    const announcements = wx.getStorageSync('announcements') || '[]';
    const announcementsList = JSON.parse(announcements);
    
    const announcement = {
      id: Date.now(),
      title: booking.activityName || '场地预约活动',
      content: `活动时间：${booking.date} ${booking.timeSlot}\n活动地点：${booking.venue}\n主办单位：${booking.organizer || '未填写'}\n参加人数：${booking.participants || 0}人`,
      date: booking.date,
      createdAt: new Date().toISOString(),
      type: booking.activityName ? 'published' : 'draft'
    };
    
    announcementsList.unshift(announcement);
    wx.setStorageSync('announcements', JSON.stringify(announcementsList));
    
    return announcement;
  },

  setDarkMode(isDark, showToast = true){
    this.globalData.darkMode = isDark;
    wx.setStorageSync('darkMode', isDark);

    // update navigation bar
    wx.setNavigationBarColor({
        frontColor: isDark ? '#ffffff' : '#000000',
        backgroundColor: isDark ? '#1A1A1A' : '#ffffff',
        success: () => console.log('Nav bar updated'),
        fail: (err) => console.error('Nav bar update failed:', err)
    });

    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    if (currentPage) {
        currentPage.setData({ isDarkMode: isDark});

    }
    if(showToast){
        wx.showToast({ 
        title: isDark ? '🌙 深色模式' : '☀️ 浅色模式', 
        icon: 'none' 
      });
    }

  }, 

 addNotification(notify) {
  const list = JSON.parse(wx.getStorageSync('notifyList') || '[]');
  const lang = this.globalData.currentLang || 'zh';
  
  list.unshift({
    ...notify,
    id: Date.now(),
    time: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    isRead: false,
    // Use translated title if key exists
    title: i18n.t(notify.titleKey, lang) || notify.title
  });
  
  wx.setStorageSync('notifyList', JSON.stringify(list));
  
  // Update tab badge
  const unread = list.filter(n => !n.isRead).length;
  wx.setTabBarBadge({ index: 2, text: unread > 99 ? '99+' : String(unread) });
},
});