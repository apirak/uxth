// Set this to an event object to show the banner; use null when there is no event.
// Example: { title: 'UX Thailand Meetup', details: 'วันเสาร์ที่ 15 ก.พ. · กรุงเทพฯ', url: 'https://example.com' }
const upcomingEvent = null;

if (upcomingEvent) {
  document.querySelector('#event-title').textContent = upcomingEvent.title;
  document.querySelector('#event-details').textContent = upcomingEvent.details;
  document.querySelector('#event-link').href = upcomingEvent.url;
  document.querySelector('#event').hidden = false;
}
