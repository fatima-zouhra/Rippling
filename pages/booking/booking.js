const app = getApp();
const i18n = require('../../utils/i18n');

Page({
  data: {
    isDarkMode: false,
    selectedDate: '',
    formattedDate: '',
    venues: [   // venues is a dict in app.js, but I also define it here for easier access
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
    selectedVenue: null,
    selectedTimeSlot: '',
    activityName: '',
    participants: '',
    guestName: '',
    organizer: '',
    needCoffee: false,
    needPastries: false,
    needOther: false,
    otherRemarks: '',
    generateAnnouncement: true,
    lang: 'zh',
    i18n: {},
  },

  onShow() {
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ texts: i18n.getAll(lang) });
   
  },
  
  onLoad(options) {
    const app = getApp();

    if (!app.globalData.currentUser) {
        wx.redirectTo({ url: '/pages/login/login' });
        return;
    
    
  }

  const { date } = options;
  this.setData({
    selectedDate: date || this.getToday(),
    formattedDate: date || this.getToday(),
    isInternalUser: app.isInternalUser(), // ✅ Key line
    venues: app.globalData.venues,
    timeSlots: app.globalData.timeSlots
  });

  this.initLanguage();
},
  
getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },
  
  onInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [field]: e.detail.value });
  },
  
  selectVenue(e) {
  const venueId = parseInt(e.currentTarget.dataset.id, 10);
  const current = this.data.selectedVenue;
  this.setData({ 
    selectedVenue: current === venueId ? null : venueId
  });
  console.log('venue selected:', this.data.selectedVenue);
},

selectTimeSlot(e) {
  const slot = e.currentTarget.dataset.slot;
  const current = this.data.selectedTimeSlot;
  this.setData({ 
    selectedTimeSlot: current === slot ? '' : slot 
  });
  console.log('time slot selected:', this.data.selectedTimeSlot);
},
  
  toggleCheckbox(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [field]: !this.data[field] });
  },
  
  toggleAnnouncement(e) {
    this.setData({ generateAnnouncement: e.detail.value });
  },
  
  submitBooking() {
    const { 
      selectedDate, 
      selectedVenue, 
      selectedTimeSlot,
      activityName
    } = this.data;
    
    // Validation
    if (!selectedVenue) {
      wx.showToast({ title: '请选择场地', icon: 'none' });
      return;
    }
    
    if (!selectedTimeSlot) {
      wx.showToast({ title: '请选择时间段', icon: 'none' });
      return;
    }
    
    const venue = this.data.venues.find(v => v.id === selectedVenue);
    
    const booking = {
      id: Date.now(),
      date: selectedDate,
      venue: venue.name,
      timeSlot: selectedTimeSlot,
      activityName: activityName,
      participants: parseInt(this.data.participants) || 0,
      guestName: this.data.guestName,
      organizer: this.data.organizer,
      needCoffee: this.data.needCoffee,
      needPastries: this.data.needPastries,
      otherRemarks: this.data.otherRemarks,
      createdAt: new Date().toISOString()
    };
    
    app.saveBooking(booking);

    app.addNotification({
      type: 'booking',
      title: '预约成功',
      content: `您已成功预约 ${booking.venue} ${booking.timeSlot}`
    });

    // If visitor, add approval notice:
    if (app.globalData.currentUser?.role === 'visitor') {
      app.addNotification({
        type: 'approval',
        title: '等待审核',
        content: '访客预约需人工审核，请留意通知'
      });
    }
    
    // Generate announcement if needed
    if (this.data.generateAnnouncement && activityName) {
      app.generateAnnouncement(booking);
    }
    
    wx.showToast({ 
      title: '预约成功', 
      icon: 'success',
      duration: 2000
    });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },
  
  closeModal() {
    wx.navigateBack();
  },
  initLanguage() {
    const lang = wx.getStorageSync('lang') || 'zh';
    this.setData({
      lang,
      i18n: i18n.getAll(lang)
    });
  },
  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  },
});