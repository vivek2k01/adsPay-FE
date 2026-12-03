// Fallback/initial data — live data is fetched from AdEarnBackend (src/utils/api.js)

export const banners = [
  { id: 'b1', title: 'Swiggy x Zomato Food Fest', subtitle: 'Watch food ads & unlock up to 60% OFF coupons', color: '#FF9A6B' },
  { id: 'b2', title: 'iPhone 16 Pro & Vivo Drops', subtitle: 'Latest smartphone ads paying ₹5 per view', color: '#7C9CFF' },
  { id: 'b3', title: 'Tata EV & Nexon Showcase', subtitle: 'Book a free test drive & earn ₹6 bonus', color: '#2FD9C4' },
  { id: 'b4', title: 'ixigo Travel & Train Deals', subtitle: 'Zero convenience fee offers live now', color: '#F2B84B' },
  { id: 'b5', title: 'College & Coaching Scholarships', subtitle: 'JEE, NEET & Upskilling ads with ₹4 rewards', color: '#4ADE80' },
  { id: 'b6', title: 'Domino’s & BigBasket Weekend', subtitle: 'Extra 2x coins on grocery & pizza ads', color: '#FF6B6B' },
];

export const accountBanners = [
  { id: 'ab1', title: 'Instant UPI Payouts', subtitle: 'Redeem your earnings from Swiggy, Zomato & Tata ads', color: '#2FD9C4' },
  { id: 'ab2', title: 'Zomato Gold & Domino’s Perks', subtitle: 'Use wallet rewards for weekend food vouchers', color: '#F2B84B' },
  { id: 'ab3', title: 'ixigo Flight Cashback', subtitle: 'Flat ₹500 off when you reach 50 watched ads', color: '#7C9CFF' },
  { id: 'ab4', title: 'VIP 7-Day Streak Bonus', subtitle: 'Unlock ₹100 extra + BigBasket gift card', color: '#FF9A6B' },
];

export const editProfileBanners = [
  { id: 'eb1', title: 'Verify UPI for Instant Payouts', subtitle: 'Link active UPI for Domino’s, Swiggy & cash withdrawals', color: '#F2B84B' },
  { id: 'eb2', title: 'Student Coaching & College Bonus', subtitle: 'Update email to unlock ₹15 + scholarship alerts', color: '#2FD9C4' },
  { id: 'eb3', title: 'iPhone & Vivo Exchange Alerts', subtitle: 'Verify phone number for early gadget drop deals', color: '#7C9CFF' },
  { id: 'eb4', title: 'Skincare & Fashion Sample Box', subtitle: 'Complete profile for curated brand ad rewards', color: '#FF9A6B' },
];

export const bannersByScreen = {
  home: banners,
  account: accountBanners,
  wallet: [
    { id: 'wb1', title: 'Groww Zero-Brokerage Mutual Funds', subtitle: 'Start daily SIPs from ₹100 with instant UPI', tag: 'INVEST • GROWW' },
  ],
  vouchers: [
    { id: 'vb1', title: 'Nykaa Vitamin C Radiance Serum', subtitle: 'Flat ₹200 off skincare gift hampers this week', tag: 'BEAUTY • NYKAA' },
  ],
  saved_vouchers: [
    { id: 'svb1', title: 'ixigo Domestic Flight Cashback', subtitle: 'Zero convenience fee + ₹750 off round trips', tag: 'TRAVEL • IXIGO' },
  ],
  edit_profile: editProfileBanners,
};

export const categories = [
  { id: 'c1', name: 'Food', icon: 'fast-food-outline' },
  { id: 'c2', name: 'Grocery', icon: 'cart-outline' },
  { id: 'c3', name: 'Tech', icon: 'laptop-outline' },
  { id: 'c4', name: 'Auto', icon: 'car-sport-outline' },
  { id: 'c5', name: 'Education', icon: 'school-outline' },
  { id: 'c6', name: 'Travel', icon: 'airplane-outline' },
  { id: 'c7', name: 'Skin Care', icon: 'sparkles-outline' },
  { id: 'c8', name: 'Fashion', icon: 'shirt-outline' },
  { id: 'c9', name: 'Electronics', icon: 'watch-outline' },
  { id: 'c10', name: 'Finance', icon: 'cash-outline' },
  { id: 'c11', name: 'Movies', icon: 'film-outline' },
  { id: 'c12', name: 'Events', icon: 'calendar-outline' },
];

export const offers = [
  { id: 'o1', brand: 'Swiggy', badge: '60% OFF', title: 'Flat 60% OFF on Swiggy', subtitle: 'Valid on biryani, bowls & late-night food orders above ₹199', code: 'SWIGGY60', tag: 'Food', color: '#FF9A6B' },
  { id: 'o2', brand: 'Zomato', badge: 'UPTO 50%', title: 'Up to 50% OFF on Zomato', subtitle: 'Extra free delivery with Zomato Gold restaurants', code: 'ZOMATO50', tag: 'Food', color: '#FF6B6B' },
  { id: 'o3', brand: 'BigBasket', badge: '₹150 OFF', title: '₹150 OFF on BigBasket', subtitle: 'Fresh fruits, veggies & BBNow 10-min grocery delivery', code: 'BBFRESH150', tag: 'Grocery', color: '#4ADE80' },
  { id: 'o4', brand: "Domino's", badge: '1+1 FREE', title: "Buy 1 Get 1 on Domino's", subtitle: 'Applicable on medium Cheese Burst & Veg Extravaganza pizzas', code: 'DOMBOGO', tag: 'Pizza', color: '#7C9CFF' },
  { id: 'o5', brand: 'ixigo', badge: '₹750 OFF', title: 'Flat ₹750 OFF on ixigo Flights', subtitle: 'Zero convenience fee on domestic flights & train tatkal', code: 'IXIGOFLY', tag: 'Travel', color: '#2FD9C4' },
  { id: 'o6', brand: 'RedBus', badge: '10% OFF', title: '10% OFF on RedBus', subtitle: 'Save on AC & sleeper bus tickets above ₹500', code: 'REDBUS10', tag: 'Travel', color: '#F2B84B' },
  { id: 'o7', brand: 'Apple iPhone', badge: '₹5000 OFF', title: '₹5,000 Instant Bank Off on iPhone', subtitle: 'No-cost EMI + exchange bonus on iPhone 16 & 16 Pro', code: 'APPLE5K', tag: 'Tech', color: '#7C9CFF' },
  { id: 'o8', brand: 'Vivo Store', badge: '15% CASHBACK', title: 'Vivo V40 Pro Launch Offer', subtitle: 'Free TWS earbuds + 15% cashback on pre-booking', code: 'VIVOPRO15', tag: 'Mobiles', color: '#2FD9C4' },
  { id: 'o9', brand: 'Tata Motors', badge: 'FREE TEST DRIVE', title: 'Tata Nexon EV VIP Test Drive', subtitle: 'Book test drive & get ₹250 fuel/charging voucher', code: 'TATAEV250', tag: 'Auto', color: '#F2B84B' },
  { id: 'o10', brand: 'GlowSkin & Minimalist', badge: 'FLAT 25%', title: 'Flat 25% OFF Skincare Combos', subtitle: 'Vitamin C serum, SPF 50 sunscreen & niacinamide kit', code: 'GLOW25', tag: 'Skin Care', color: '#FF9A6B' },
];

export const adQueue = [
  {
    id: 'ad1',
    title: 'Swiggy 60% OFF Super Saver',
    uploader: 'Swiggy India',
    uploaderIcon: 'fast-food',
    category: 'Food',
    durationSec: 10,
    reward: 3,
    description: 'Craving hot biryani, burgers, or desserts? Order on Swiggy with flat 60% off on top city restaurants.',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    accentColor: '#FF9A6B',
    likes: 412,
    dislikes: 8,
  },
  {
    id: 'ad3',
    title: 'Zomato Gold Free Delivery',
    uploader: 'Zomato Official',
    uploaderIcon: 'restaurant',
    category: 'Food',
    durationSec: 12,
    reward: 4,
    description: 'Unlock unlimited free deliveries across 50,000+ restaurants plus up to 40% extra dining bill discounts.',
    videoUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4',
    accentColor: '#FF6B6B',
    likes: 530,
    dislikes: 11,
  },
  {
    id: 'ad15',
    title: 'Tata Nexon.ev 465km Long Range',
    uploader: 'Tata Motors EV',
    uploaderIcon: 'car-sport',
    category: 'Auto',
    durationSec: 15,
    reward: 6,
    description: '5-star Bharat NCAP safety, 12.3-inch Harman touchscreen, and 465km certified range.',
    videoUrl: 'https://samplelib.com/lib/preview/mp4/sample-15s.mp4',
    accentColor: '#2FD9C4',
    likes: 618,
    dislikes: 9,
  },
  {
    id: 'ad17',
    title: 'iPhone 16 Pro Titanium Camera',
    uploader: 'Apple Authorised',
    uploaderIcon: 'logo-apple',
    category: 'Tech',
    durationSec: 14,
    reward: 5,
    description: 'A18 Pro chip, 4K 120fps Dolby Vision video, and up to ₹22,000 trade-in value.',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    accentColor: '#7C9CFF',
    likes: 742,
    dislikes: 12,
  },
];

export const performance = {
  totalHoursWatched: 18.5,
  totalAdsWatched: 342,
  todaysEarning: 24,
  walletBalance: 486,
};

export const notifications = [
  {
    id: 'n1',
    title: '24 New Brand Ads Live!',
    body: 'Swiggy, Zomato, iPhone 16 Pro, Tata EV, ixigo & skincare ads now paying up to ₹6!',
    icon: 'flash-outline',
    color: '#F2B84B',
    read: false,
  },
  {
    id: 'n2',
    title: 'Swiggy 60% OFF + Zomato 50% OFF',
    body: 'New food & BigBasket grocery coupons unlocked in Upcoming Offers.',
    icon: 'pricetag-outline',
    color: '#2FD9C4',
    read: false,
  },
  {
    id: 'n3',
    title: '5-Day Streak Unlocked',
    body: 'Watch 2 more days in a row to claim your ₹100 streak bonus.',
    icon: 'flame-outline',
    color: '#FF9A6B',
    read: false,
  },
];

const hoursFromNow = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

export const vouchers = [
  {
    id: 'v1',
    category: 'Shopping',
    scratched: false,
    saved: false,
    expiresAt: hoursFromNow(18),
    brand: null,
    title: 'Hidden Brand Voucher',
    discountBadge: 'SCRATCH TO UNLOCK',
    code: null,
    terms: 'Scratch card to reveal offer, promo code & redeem link.',
    redeemUrl: null,
  },
  {
    id: 'v2',
    category: 'Food',
    scratched: false,
    saved: false,
    expiresAt: hoursFromNow(36),
    brand: null,
    title: 'Hidden Brand Voucher',
    discountBadge: 'SCRATCH TO UNLOCK',
    code: null,
    terms: 'Scratch card to reveal offer, promo code & redeem link.',
    redeemUrl: null,
  },
  {
    id: 'v3',
    category: 'Tech',
    scratched: false,
    saved: false,
    expiresAt: hoursFromNow(72),
    brand: null,
    title: 'Hidden Brand Voucher',
    discountBadge: 'SCRATCH TO UNLOCK',
    code: null,
    terms: 'Scratch card to reveal offer, promo code & redeem link.',
    redeemUrl: null,
  },
];
