// ============================================================
//  Everything Marc may need to change lives in this one file.
// ============================================================
window.MRKUS = {
  instagramUrl: "https://www.instagram.com/mrkus_tattoo/",

  // Three reels for the home page. Download them from Instagram as .mp4
  // and drop them into the /videos folder with these names.
  reels: ["videos/reel-1.mp4", "videos/reel-2.mp4", "videos/reel-3.mp4"],
  reelSpeed: 0.7, // 1 = normal speed, 0.7 = 30% slower

  // Portfolio feed. Paste the JSON feed URL from behold.so here once the
  // Instagram account is connected. Until then the grid shows placeholders.
  instagramFeedUrl: "https://feeds.behold.so/SaG7nhGqQPPS1kDd9myj",

  // Opening hours. Mon–Fri bookable straight away, Sat/Sun = request only.
  // The session choices shown after picking a day
  sessions: [
    { name: "Morning", time: "10:00 – 13:30" },
    { name: "Afternoon", time: "14:00 – 18:00" },
    { name: "All day session", time: "10:00 – 18:00" },
  ],
  maxMonthsAhead: 4,

  // Where booking requests go. Paste a Formspree (formspree.io) endpoint
  // here; until then the form opens a pre-filled email instead.
  bookingEndpoint: "",
  bookingEmail: "hey@mrkus.berlin",
};
