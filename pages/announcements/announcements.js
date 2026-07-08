const app = getApp();
const i18n = require('../../utils/i18n');

Page({
   data: {
    isDarkMode: false,
    announcements: [],
    groupedAnnouncements: [],
    texts: {}
  },
  
  onLoad() {
    this.loadAnnouncements();
  },
  
  onShow() {
    this.loadAnnouncements();
    const lang = app.globalData.currentLang || 'zh';
    this.setData({ 
      isDarkMode: app.globalData.isDarkMode || false,
      texts: i18n.getAll(lang) 
    });
  },
  
  // Helper: Parse old announcement format to extract structured fields
 parseAnnouncementContent(announcement) {
  // If already structured, return as-is
  if (announcement.venue && announcement.timeSlot) {
    console.log('✅ Already structured, skipping parse');
    return announcement;
  }
  
  const content = announcement.content || '';
  console.log('📝 Parsing content:', content);


  const timeMatch = content.match(/活动时间[:：]\s*(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}[-\d{2}:\d{2}]+)/);
  const date = timeMatch ? timeMatch[1] : announcement.date;
  const timeSlot = timeMatch ? timeMatch[2] : '';

  const locationMatch = content.match(/活动地点[:：]\s*([^\n]+)/);
  const venue = locationMatch ? locationMatch[1].trim() : '';

  const organizerMatch = content.match(/主办单位[:：]\s*([^\n]+)/);
  const organizer = organizerMatch ? organizerMatch[1].trim() : '';
  
  const participantsMatch = content.match(/参加人数[:：]\s*(\d+)/);
  const participants = participantsMatch ? parseInt(participantsMatch[1]) : 0;
  
  console.log(' Extracted:', { date, timeSlot, venue, organizer, participants });
  
  return {
    ...announcement,
    date: date || announcement.date,
    timeSlot,
    venue,
    organizer,
    participants
  };
},
  
  loadAnnouncements() {
  console.log('📢 Loading announcements...');
  
  const announcements = wx.getStorageSync('announcements') || '[]';
  console.log('Raw storage:', announcements);
  
  let announcementsList = JSON.parse(announcements);
  console.log('Parsed announcements:', announcementsList);
  console.log('Count:', announcementsList.length);
  
  // ✅ Parse each announcement to ensure structured fields exist
  announcementsList = announcementsList.map(announcement => {
    console.log('Parsing announcement:', announcement);
    const parsed = this.parseAnnouncementContent(announcement);
    console.log('✅ Parsed result:', parsed);
    return parsed;
  });
  
  const grouped = this.groupByDate(announcementsList);
  console.log('Grouped:', grouped);
  
  this.setData({
    announcements: announcementsList,
    groupedAnnouncements: grouped
  });
  
  console.log('✅ Announcements loaded:', this.data.announcements.length);
},
  
  groupByDate(announcements) {
    const groups = {};
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lang = app.globalData.currentLang || 'zh';
    
    announcements.forEach(announcement => {
      let dateLabel;
      const announcementDate = new Date(announcement.date);
      
      if (this.isSameDate(announcementDate, today)) {
        dateLabel = i18n.t('today', lang) || 'Today';
      } else if (this.isSameDate(announcementDate, yesterday)) {
        dateLabel = i18n.t('yesterday', lang) || 'Yesterday';
      } else {
        dateLabel = announcement.date;
      }
      
      if (!groups[dateLabel]) {
        groups[dateLabel] = {
          dateLabel,
          announcements: []
        };
      }
      
      groups[dateLabel].announcements.push(announcement);
    });
    
    return Object.values(groups);
  },
  
  isSameDate(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  },
  
  viewAnnouncement(e) {
    const id = e.currentTarget.dataset.id;
    const announcement = this.data.announcements.find(a => a.id === id);
    
    if (!announcement) {
      wx.showToast({ title: '公告不存在', icon: 'none' });
      return;
    }
    
    const lang = app.globalData.currentLang || 'zh';

    wx.showModal({
      title: announcement.title,
      content: `${i18n.t('time_label', lang)}：${announcement.date} ${announcement.timeSlot}\n` +
               `${i18n.t('location_label', lang)}：${announcement.venue || i18n.t('none', lang)}\n` +
               `${i18n.t('organizer_label', lang)}：${announcement.organizer || i18n.t('none', lang)}\n` +
               `${i18n.t('participants_label', lang)}：${announcement.participants || 0}${i18n.t('people_suffix', lang)}`,
      showCancel: false,
      confirmText: i18n.t('confirm_btn', lang)
    });
  },
  
  goToBooking() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },
  
  updateTexts(lang) {
    this.setData({ texts: i18n.getAll(lang) });
  }
});