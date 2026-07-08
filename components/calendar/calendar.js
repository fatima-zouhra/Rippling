Component({
  properties: {
    selectedDate: String
  },
  
  data: {
    currentYear: 0,
    currentMonth: 0,
    days: [],
    bookedDates: []
  },
  
  lifetimes: {
    attached() {
      const now = new Date();
      this.setData({
        currentYear: now.getFullYear(),
        currentMonth: now.getMonth() + 1
      });
      this.generateCalendar();
    }
  },
  
  methods: {
    generateCalendar() {
      const { currentYear, currentMonth } = this.data;
      const firstDay = new Date(currentYear, currentMonth - 1, 1);
      const lastDay = new Date(currentYear, currentMonth, 0);
      const startingDay = firstDay.getDay();
      const totalDays = lastDay.getDate();
      
      const days = [];
      const today = new Date();
      const app = getApp();
      
      const prevMonthLastDay = new Date(currentYear, currentMonth - 1, 0).getDate();
      for (let i = startingDay - 1; i >= 0; i--) {
        days.push({
          day: prevMonthLastDay - i,
          date: '',
          isCurrentMonth: false
        });
      }
      
      // Current month days
      for (let i = 1; i <= totalDays; i++) {
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const isToday = today.getFullYear() === currentYear && 
                       today.getMonth() + 1 === currentMonth && 
                       today.getDate() === i;
        
        days.push({
          day: i,
          date: dateStr,
          isCurrentMonth: true,
          isToday: isToday,
          isSelected: this.data.selectedDate === dateStr,
          isBooked: app.globalData.bookedDates.includes(dateStr)
        });
      }
      
      // Next month days
      const remainingDays = 42 - days.length;
      for (let i = 1; i <= remainingDays; i++) {
        days.push({
          day: i,
          date: '',
          isCurrentMonth: false
        });
      }
      
      this.setData({ days });
    },
    
    prevMonth() {
      let { currentYear, currentMonth } = this.data;
      if (currentMonth === 1) {
        currentMonth = 12;
        currentYear--;
      } else {
        currentMonth--;
      }
      this.setData({ currentYear, currentMonth });
      this.generateCalendar();
    },
    
    nextMonth() {
      let { currentYear, currentMonth } = this.data;
      if (currentMonth === 12) {
        currentMonth = 1;
        currentYear++;
      } else {
        currentMonth++;
      }
      this.setData({ currentYear, currentMonth });
      this.generateCalendar();
    },
    
    selectDate(e) {
      const { date } = e.currentTarget.dataset;
      if (date) {
        this.triggerEvent('datechange', { date });
      }
    }
  },
  
  observers: {
    selectedDate: function(date) {
      this.generateCalendar();
    }
  }
});