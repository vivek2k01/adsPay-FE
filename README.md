# AdEarn — Frontend (React Native / Expo)

Native app frontend jisme 3 screens hai: **Home**, **Ads**, **Account**.
Stack: **Expo + React Native + React Navigation**. Ye choice isliye kyu ki
ek hi codebase se Android aur iOS dono par native app ban jaata hai.

## Setup (local machine par)

```bash
npm install
npx expo start
```

Phir Expo Go app (Android/iOS) se QR scan karo, ya `a`/`i` dabao emulator ke liye.

## Folder structure

```
App.js                      # root entry, navigation + global provider
src/
  constants/
    theme.js                # colors, spacing, typography tokens
    mockData.js             # banners, categories, offers, ad queue (replace with real API)
  context/
    AppContext.js           # wallet balance, earnings, totalAdsWatched — global state
  components/
    AutoBanner.js            # auto-sliding banner carousel (3/4/5+ banners supported)
    StatCard.js               # performance stat tile
    CategoryGrid.js           # ad category grid
    OfferCard.js              # upcoming offer with progress bar
  navigation/
    BottomTabs.js            # Home / Ads / Account tab bar
  screens/
    HomeScreen.js            # banner + performance + offers + categories
    AdScreen.js               # ad player with no-skip lock + like/dislike/share
    AccountScreen.js          # banner + profile + wallet + settings menu + logout
```

## Screen-by-screen — kya implement hua hai

**Home** — auto-slide banner (koi bhi count chalega, `mockData.banners` me
items add karo bas), performance stats (hours watched / total ads / today's
earning), upcoming offers with progress bar, aur category grid (Education,
Electronics, Movies, Skin Care, Tech, Fashion, Events, Finance).

**Ads** — full-screen vertical ad player. Har ad apni poori duration
(`durationSec`) chalta hai; jab tak timer khatam nahi hota, `scrollEnabled`
false rehta hai — matlab user agla ad par manually scroll nahi kar sakta.
Timer khatam hote hi lock hat jaata hai aur "Scroll up for next ad" hint aa
jaata hai. Like/Dislike buttons, uploader ka naam, aur Share button (native
share sheet) sab implement hai.

**Account** — top par wahi auto-slide banner, profile card (edit button),
wallet balance + withdraw, aur menu: Performance, Settings, Support & Help,
Logout (confirmation alert ke saath).

## ⚠️ Fraud-prevention — important, backend ke bina ye adhoora hai

Aapne bola ki koi user is app ko "hack" na kar paaye taki genuine engagement
ke bina hi paise mil jaaye. Isko sirf frontend se solve **nahi** kiya ja
sakta — client-side code hamesha modify/bypass ho sakta hai (rooted device,
modified APK, automation tools, etc). Is codebase me maine jo bhi
UI-level roadblocks daale hai (timer lock, AppState-based pause) wo sirf
**UX ke liye** hai, security ke liye nahi. Real system ke liye backend par
ye zaruri hai:

1. **Reward server par credit ho, client par nahi.** Client sirf "ad ID X ka
   playback event bhejo" karo; asli coin/₹ addition backend calculate kare
   — is app me `AppContext.creditAdReward()` sirf demo ke liye hai.
2. **Ad playback verify karo server-side** — video ad ke case me periodic
   heartbeat pings bhejo (har 2-3 sec), agar heartbeats miss ho to reward
   invalid maano.
3. **Rate limiting** — per-user per-day ad limit, aur same ad repeat-watch
   par diminishing/zero reward.
4. **Device/account fraud checks** — multiple accounts same device se,
   emulator detection, root/jailbreak detection (e.g. Play Integrity API /
   Apple DeviceCheck).
5. **Anomaly detection** — agar koi user din bhar non-stop ads dekh raha hai
   bina kisi UI-interaction pattern ke (touch/scroll gaps bilkul consistent
   hai), to flag karo.

Ye sab backend + native module level ka kaam hai — jab aap BE (backend)
design karoge tab ye points dhyan me rakhna. Chaho to main backend ke liye
API contract (endpoints, request/response shape) bhi likh sakta hu.

## Next steps

- Real banner images (`react-native-fast-image` ya `expo-image`)
- Real ad video/creative rendering (`expo-av` Video component)
- Auth flow (login/signup) — abhi Account screen me mock user hai
- API layer (`src/utils/api.js`) real backend se connect karne ke liye
- Push notifications for daily streak reminders
