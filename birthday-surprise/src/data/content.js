// ============================================================
//  SITE CONFIG — All personal details here
// ============================================================
export const SITE_CONFIG = {
  brotherName:      "Mahir",          // ← His actual name
  brotherNicknames: ["Pagal Bhai", "Bhailuu Bhai", "Masti Khor", "Nakhrebaaz"],
  sisterName:       "Puju",           // ← His crazy, loving sister
  birthdayDate:     "5 December 2026",
  birthdayYear:     2026,
  birthdayMonth:    11,               // 0-indexed: 11 = December
  birthdayDay:      5,
  passwordEnabled:  false,
  password:         "mahir2026",
  musicEnabled:     true,
  musicSrc:         "/memories/music/background.mp3",
  openingTagline:   "Tari birthday par gift karta thodu alag karvanu hatu, etle aa nani si duniya banavi chhe. From your Puju 😂❤️",
  // Optional Cloudinary Unsigned Upload config for syncing photos across devices
  cloudinaryCloudName:    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "",
  cloudinaryUploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "",
}

// ============================================================
//  NATURAL SISTER-STYLE SECTION COPY (Puju -> Mahir)
// ============================================================
export const SECTION_COPY = {
  countdown: {
    eyebrow:  "Getting closer to Dec 5 🎂",
    subNote:  "Don't try looking cool now, Mahir, I already know you smiled 😂",
  },
  timeline: {
    eyebrow:  "How Puju and Mahir ended up like this 👀",
    title:    "From three short texts to all of this",
    subtitle: "Our random masti, pointless debates, food checks, and all the little moments in between.",
  },
  memories: {
    eyebrow:  "Our photo corner ✨",
    title:    "A floating mix of our pictures",
    subtitle: "Move it around, tap any frame, or add more of our photos anytime 🤍",
  },
  gallery: {
    eyebrow:  "Snapshots & bakbak 🤭",
    title:    "Acting normal on camera for once 😂",
    subtitle: "Rare photos where neither of us is mid-argument. Tap any frame or switch layouts.",
  },
  videos: {
    eyebrow:  "Clips in full masti mode 🎬",
    title:    "Our kind of fun ✨",
    subtitle: "Short clips I couldn't bear to delete, mostly us talking nonsense 😂",
  },
  fights: {
    eyebrow:  "Our favorite hobby: arguing 🌪️",
    title:    "Normal was never really our thing 🤌🏻",
    subtitle: "Too much nakhra, rare apologies, nonstop teasing, yet still running back to each other.",
  },
  bond: {
    eyebrow:  "Hard to explain, easy to feel 💫",
    title:    "Just something of our own.",
    subtitle: "No fancy label needed. Somehow my mood still flips the moment yours does.",
  },
  chapters: {
    eyebrow:  "Read slowly, okay? 💛",
    title:    "Things I Never Really Say Out Loud",
    subtitle: "Less teasing for a couple of minutes. Tap any card to read what I actually feel.",
  },
  wishes: {
    eyebrow:  "For your birthday, Mahir 🥹",
    title:    "Little wishes I genuinely mean",
    subtitle: "Take your time scrolling through these. Every note has a space for one of our pictures next to it 🤍",
  },
  letter: {
    eyebrow:  "Don't tease me after reading this 💌",
    title:    "Okay, one proper letter",
    subtitle: "Tap the envelope to open it. Yes, I actually sat down and wrote all of this 😂❤️",
  },
  birthday: {
    eyebrow:  "Make a wish, Mahir 🎉",
    title:    "Same Pagal Bhai, another year.",
    subtitle: "One more year ahead, and yes, Puju is still going to bother you just as much ✨",
  },
}

// ============================================================
//  OPENING HERO FLOATING CARDS (Puju's chaotic corner notes)
// ============================================================
export const HERO_FLOATING_NOTES = [
  {
    id: "hn1",
    tag: "📸 Photo Proof",
    emoji: "📸",
    tint: "#ffd8ea",
    caption: "Proof you actually have decent pics 😂",
    secret: "Pretends to hate taking pictures, still asks 'ye wala sahi aaya na?' five times — Puju 😤📸",
  },
  {
    id: "hn2",
    tag: "🍜 Food Check",
    emoji: "🍜",
    tint: "#ffe5cf",
    caption: "Go eat something before you start 😂",
    secret: "Skips lunch? Expect a full lecture from across cities within minutes 😂🍔",
  },
  {
    id: "hn3",
    tag: "🌪️ Daily Fights",
    emoji: "🥊",
    tint: "#e8dfff",
    caption: "Arguing nonstop since day one",
    secret: "The same person I fight with over anything is still the first one I run to when something matters 🤍",
  },
  {
    id: "hn4",
    tag: "❤️ Still Family",
    emoji: "💖",
    tint: "#dff6ff",
    caption: "Irritate you always. Care even more.",
    secret: "We argue, we tease, and I still wouldn't trade my Bhailuu Bhai for anyone 🫶✨",
  },
  {
    id: "hn5",
    tag: "🎁 Gift Note",
    emoji: "👑",
    tint: "#fff3c4",
    caption: "Your sister is already your best gift 😂",
    secret: "No exchanges or refunds available. You are stuck with Puju for good 😂❤️",
  },
]

// ============================================================
//  TIMELINE MEMORIES — Add your own moments
// ============================================================
export const TIMELINE_MEMORIES = [
  {
    id: "t1",
    date: "The Beginning",
    title: "Jyare pehli vaar properly vaatein karya",
    description: "It stayed super simple at first. Good morning. Khaana khaya? Good night. Just three quick texts, and somehow it became something I looked forward to.",
    image: null,
    emoji: "💫",
    type: "beginning",
    color: "#e86f9c",
    bgTint: "#fff0f6",
  },
  {
    id: "t2",
    date: "Early Days",
    title: "Teen messages thi saru thayu",
    description: "Morning, lunch check, night. Every single day like a habit, until one day a message didn't come and the whole day felt weirdly empty.",
    image: null,
    emoji: "☀️",
    type: "sweet",
    color: "#ee8760",
    bgTint: "#fff4eb",
  },
  {
    id: "t3",
    date: "Fight Season 1",
    title: "Pehli 'badi' ladai 😂",
    description: "Honestly neither of us remembers what started it anymore. Probably something super silly, and neither of us wanted to give in first.",
    image: null,
    emoji: "🌪️",
    type: "fight",
    color: "#9a7ee0",
    bgTint: "#f4efff",
  },
  {
    id: "t4",
    date: "Random Afternoons",
    title: "Completely useless conversations",
    description: "Hours spent talking about nothing at all. Jokes, food opinions, random things from the day. Those pointless chats ended up being my favourite ones.",
    image: null,
    emoji: "😂",
    type: "funny",
    color: "#4ca3dd",
    bgTint: "#edf8ff",
  },
  {
    id: "t5",
    date: "A Quiet Difficult Day",
    title: "Jyare ek was okay nahi",
    description: "Nobody had to explain much that day. You just knew something was off, and I realized distance never really stops real care.",
    image: null,
    emoji: "🌙",
    type: "emotional",
    color: "#45b683",
    bgTint: "#edfcf4",
  },
  {
    id: "t6",
    date: "Food Drama Era",
    title: "\"Khaana kha le yaar!\" every single day",
    description: "You ask if I ate. I push it off. You get annoyed for real. I finally go eat. Same cycle every day, irritating and sweet at the same time.",
    image: null,
    emoji: "🍜",
    type: "funny",
    color: "#dda82e",
    bgTint: "#fffbeb",
  },
  {
    id: "t7",
    date: "Now",
    title: "We became each other's daily habit",
    description: "Somewhere between all the arguments, food lectures, random chats, and rough days, we just became someone the other person checks in on without thinking twice.",
    image: null,
    emoji: "⭐",
    type: "sweet",
    color: "#39b2aa",
    bgTint: "#edfcfa",
  },
]

// ============================================================
//  GALLERY PHOTOS — Replace nulls or upload via Manage Memories
// ============================================================
export const GALLERY_PHOTOS = [
  { id: "p1", src: null, caption: "One of my favourite random days.", date: null, placeholder: "📸", tape: "left", tint: "#ffd6e8" },
  { id: "p2", src: null, caption: "Trying not to laugh while acting angry 😒", date: null, placeholder: "😒", tape: "right", tint: "#e9e0ff" },
  { id: "p3", src: null, caption: "Actually smiling together for once 😂", date: null, placeholder: "😂", tape: "none", tint: "#fff4c4" },
  { id: "p4", src: null, caption: "A quiet day I still like looking back at.", date: null, placeholder: "🌅", tape: "left", tint: "#d8f0ff" },
  { id: "p5", src: null, caption: "Surviving five minutes without arguing 😂", date: null, placeholder: "✌️", tape: "right", tint: "#daf7e8" },
  { id: "p6", src: null, caption: "No caption needed for this one 💫", date: null, placeholder: "💫", tape: "none", tint: "#ffe2cf" },
]

// ============================================================
//  VIDEOS
// ============================================================
export const VIDEOS = [
  { id: "v1", src: null, thumbnail: null, caption: "Just a random clip I kept.", date: null, placeholder: "🎬" },
  { id: "v2", src: null, thumbnail: null, caption: "Nothing planned, which makes it better.", date: null, placeholder: "📹" },
  { id: "v3", src: null, thumbnail: null, caption: "More of our usual nonsense 😂", date: null, placeholder: "😂" },
]

// ============================================================
//  FIGHTS DATA
// ============================================================
export const FIGHT_LINES = [
  "Arguing one minute, sending memes the next like nothing happened 🙃",
  "Nobody wins our arguments. Banne ne lage chhe ke aapne sahi chhe.",
  "Saying 'sorry' is still pretty rare between us.",
  "We can easily turn the tiniest thing into a two-hour debate.",
  "Still, the moment something actually goes wrong, the whole fight disappears.",
  "Fight for an hour, stay quiet for ten minutes, and go right back to talking 😂",
  "Half the time we don't even remember what the fight was originally about.",
]

export const FIGHT_DIALOGUES = [
  { speaker: "Puju", text: "Tu bilkul galat hai!", emoji: "😤" },
  { speaker: "Mahir", text: "Main BILKUL sahi hoon!", emoji: "😠" },
  { speaker: "Puju", text: "NAHI HAI! Sab sun le!", emoji: "😡" },
  { speaker: "Mahir", text: "Baat karna bekaar hai tere saath.", emoji: "🙄" },
  { speaker: "Puju", text: "TERE SAATH BEKAAR HAI!", emoji: "😤" },
  { speaker: "Both", text: "...", emoji: "😶" },
  { speaker: "Mahir", text: "Khana khaya tune?", emoji: "😒" },
  { speaker: "Puju", text: "...theek hai. Nahi khaya.", emoji: "😑" },
  { speaker: "Mahir", text: "Jaa. Kha le. 🙄", emoji: "😤" },
  { speaker: "Puju", text: "Okay fine. 😑", emoji: "😑" },
]

export const DRAMATIC_RESULT = "Equal nakhra on both sides. No wonder every fight drags on 😂"

// ============================================================
//  BIRTHDAY WISHES — Casual, personal birthday wishes
// ============================================================
export const BIRTHDAY_WISHES = [
  "I hope you find plenty of reasons to grin even on plain, ordinary days, Mahir.",
  "I hope life treats you kindly, and whenever rough weeks come up, you get right through them.",
  "All those quiet dreams you don't brag about, I really hope you get every single one of them.",
  "Never feel like you have to handle tough days alone. Even when I'm annoying you, I'm still right here.",
  "Whenever something goes wrong, I hope you always have it in you to dust it off and start fresh.",
  "Please stay the same teasing, stubborn, caring Pagal Bhai you are. Don't turn boring on me 😂",
  "I hope good news and random little surprises keep showing up for you all year.",
  "Mostly, I hope this crazy, emotional, messy bond of ours stays just like this for a really long time.",
]

export const WISH_SCRAPBOOK_META = [
  {
    layout: "polaroid-right",
    bg: "linear-gradient(135deg, #fff6c9 0%, #ffe8e0 100%)",
    accent: "#dda82e",
    tapeColor: "#ffb8d0",
    sticker: "☀️",
    handNote: "especially on slow afternoons 😂",
    photoPlaceholder: "😄",
  },
  {
    layout: "float-left",
    bg: "linear-gradient(135deg, #f2ebff 0%, #e1f4ff 100%)",
    accent: "#9a7ee0",
    tapeColor: "#b8e6fe",
    sticker: "🌈",
    handNote: "always cheering for you 🤍",
    photoPlaceholder: "🌤️",
  },
  {
    layout: "corner-top",
    bg: "linear-gradient(135deg, #ffe7dc 0%, #fff4eb 100%)",
    accent: "#ee8760",
    tapeColor: "#ffe49e",
    sticker: "✨",
    handNote: "quiet goals count most ✨",
    photoPlaceholder: "🌟",
  },
  {
    layout: "dual-peek",
    bg: "linear-gradient(135deg, #e1f5ff 0%, #e5fff3 100%)",
    accent: "#4ca3dd",
    tapeColor: "#d8c6ff",
    sticker: "🫶",
    handNote: "bothering you counts as support 🤭",
    photoPlaceholder: "🫂",
  },
  {
    layout: "postcard-bottom",
    bg: "linear-gradient(135deg, #e2faed 0%, #f0f9ff 100%)",
    accent: "#45b683",
    tapeColor: "#ffcab0",
    sticker: "🌱",
    handNote: "5 December · fresh start 🌸",
    photoPlaceholder: "🌿",
  },
  {
    layout: "chaos-side",
    bg: "linear-gradient(135deg, #ffe3ef 0%, #fff0d9 100%)",
    accent: "#e86f9c",
    tapeColor: "#a8ebd0",
    sticker: "🏆",
    handNote: "Pagal Bhai award 🥇😂",
    photoPlaceholder: "🤪",
  },
  {
    layout: "ticket-tilt",
    bg: "linear-gradient(135deg, #dcfbf7 0%, #f3e8ff 100%)",
    accent: "#39b2aa",
    tapeColor: "#ffd0df",
    sticker: "🦋",
    handNote: "good days out of nowhere 💫",
    photoPlaceholder: "🎈",
  },
  {
    layout: "finale-duo",
    bg: "linear-gradient(135deg, #ffe6f2 0%, #fff3cc 50%, #e2f2ff 100%)",
    accent: "#e86f9c",
    tapeColor: "#ffd97d",
    sticker: "❤️",
    handNote: "too much nakhra, too much love 🤍",
    photoPlaceholder: "🎂",
  },
]

// ============================================================
//  PERSONAL CHAPTERS — 11 chapters about your real bond
// ============================================================
export const CHAPTERS = [
  {
    id: "c1",
    number: "01",
    title: "Bhailuu Bhai, Oyy!",
    subtitle: "The funny, irritating, loud side of us",
    type: "funny",
    emoji: "😂",
    color: "#ee8760",
    bgGradient: "linear-gradient(135deg, #fff5eb 0%, #ffe1c8 100%)",
    content: [
      "Bhai oyy, su che tare? 😂",
      "Heran nai kar, maris tane, seriously!",
      "Nobody irritates me quite like Mahir does. Sometimes it genuinely feels like annoying me is his full-time hobby.",
      "Aapni arguments nu koi logic nathi. We start fighting about one thing, jump to something completely different, and neither of us remembers how it even started.",
      "The teasing and leg-pulling never slow down either.",
      "And somehow you're still the same person I can talk to for hours without getting bored 😂",
    ],
    funFact: "Usually takes around 7 minutes before an argument starts 😂",
  },
  {
    id: "c2",
    number: "02",
    title: "A Bond I Can't Explain",
    subtitle: "Hard to put into words, easy to feel",
    type: "emotional",
    emoji: "💫",
    color: "#9a7ee0",
    bgGradient: "linear-gradient(135deg, #f5f0ff 0%, #e4dbff 100%)",
    content: [
      "Yaar, pata nahi humara rishta kya hai, kaise hai, aur itna alag kyun hai.",
      "Hum kabhi physically paas bhi nahi hote, aur phir bhi jab kuch hota hai, mahsoos ho jaata hai bina kuch kahe.",
      "Kabhi tu gussa hota hai toh main bhi bina kisi reason ke gussa ho jaati hoon. Kabhi tu upset hota hai toh mera mood bhi bina warning badal jaata hai.",
      "We fight a lot over silly things. But jab tujhe kuch hota hai na, mera saara gussa ek second mein gayab ho jaata hai.",
      "Us waqt sirf ek cheez matter karti hai. Ki tu theek hona chahiye.",
      "Main kabhi properly explain nahi kar sakti yeh connection, aur shayad zarurat bhi nahi hai.",
      "Aur humara yeh bond, chahe confusing ho ya weird ho, dil se feel hota hai.",
    ],
  },
  {
    id: "c3",
    number: "03",
    title: "You Changed More Than You Know",
    subtitle: "Something I honestly learned from knowing you",
    type: "growth",
    emoji: "🌱",
    color: "#45b683",
    bgGradient: "linear-gradient(135deg, #eefff6 0%, #d3f7e4 100%)",
    content: [
      "Tujhe pata bhi nahi hoga, par tujhse ek alag tarah ka confidence mila.",
      "Pehle boys ke saath baat karna itna comfortable nahi tha. Mujhe lagta tha main galat bol doongi, galat react kar doongi, ya woh judge karenge.",
      "Tere saath baat karte karte, bina soche hi woh hesitation khatam ho gayi.",
      "Tune mujhe realize karaya ki sab ek jaise nahi hote. Har banda woh nahi hota jaisa main sochti thi, aur uss baat ne mujhe bahut comfortable bana diya.",
      "Teri wajah se main zyada open hoon, aur bina soche bas apni tarah reh paati hoon.",
      "Thank you for being someone I can just be normal around without overthinking every word ❤️",
    ],
  },
  {
    id: "c4",
    number: "04",
    title: "The Comfort I Never Expected",
    subtitle: "Normal things that actually felt normal",
    type: "comfort",
    emoji: "🌙",
    color: "#dda82e",
    bgGradient: "linear-gradient(135deg, #fffbeb 0%, #ffefc2 100%)",
    content: [
      "Yaar, tu pehla insaan hai jiske saath mujhe periods ke baare mein baat karte waqt awkward nahi laga.",
      "Mood swings, bina reason irritation, achanak upset ho jaana, ya bina kisi baat ke rona aa jaana.",
      "Normally mujhe yeh sab explain karna ya chhupana padta, par tere saamne kabhi nahi.",
      "Tu samajh jaata hai. Kai baar bina pooche, aur kai baar bina mere kuch bataye hi.",
      "Jo cheezein baaki logon ko mazak lagti hain, woh tujhe genuinely concern karti hain.",
      "Normal cheezein normal lagni chahiye, aur tere saath woh sach mein normal feel karti hain. Thank you for that, Mahir.",
    ],
  },
  {
    id: "c5",
    number: "05",
    title: "The Girl with Endless Nakhra",
    subtitle: "My mood swings and your patience 👑",
    type: "funny",
    emoji: "👑",
    color: "#e86f9c",
    bgGradient: "linear-gradient(135deg, #fff0f6 0%, #ffd6e6 100%)",
    content: [
      "Okay, haan pata hai mujhe 😂",
      "Mere moods ka koi bharosa nahi hota. Kabhi kisi baat par gussa, kabhi upset, kabhi bilkul theek.",
      "Kabhi lagta hai sab kuch annoying hai, kabhi sirf baat karni hoti hai, aur kabhi bilkul chup rehna hota hai.",
      "Aur tu somehow yeh sab handle kar leta hai, bina harsh huye aur bina baat chhode.",
      "Tu hamesha shant karne ki koshish karta hai. Kabhi kaam aata hai, kabhi nahi, par tera try karna hi bahut lagta hai.",
      "Mere itne saare nakhre jhel lena koi chhoti baat nahi hai, Bhailuu Bhai 😂❤️",
    ],
    funFact: "Mood flips every few minutes, and Mahir somehow still puts up with it 😂",
  },
  {
    id: "c6",
    number: "06",
    title: "The Food Drama",
    subtitle: "\"Khaana kha le yaar\" every day 🍜",
    type: "emotional",
    emoji: "🍜",
    color: "#ee8760",
    bgGradient: "linear-gradient(135deg, #fff6f0 0%, #ffe4cf 100%)",
    content: [
      "Haan bhai, pata hai mujhe 😂",
      "Mera khaane ka scene thoda ajeeb hai. Kabhi time par kha leti hoon, kabhi bhool jaati hoon, kabhi bilkul mann nahi karta.",
      "Tu roz poochta hai, 'khaana khaya?' jaise pehle se hi pata ho ki maine skip kiya hoga.",
      "Aur jab main nahi khaati, tu sach mein upset ho jaata hai kyunki tujhe seriously tension hoti hai.",
      "Aur jab main bahut upset hoke roti hoon, toh tujhe dekh ke aur bura lag jaata hai, aur phir hum dono hi mood off karke baithe rehte hain.",
      "Funny bhi lagta hai aur dil ko achha bhi lagta hai.",
      "Itni fikar pehle kisi ne nahi ki khaane ko lekar, aur yeh baat mere liye sach mein bahut matter karti hai ❤️",
    ],
  },
  {
    id: "c7",
    number: "07",
    title: "We Became a Daily Habit",
    subtitle: "From three texts to talking all day 📱",
    type: "sweet",
    emoji: "☀️",
    color: "#dda82e",
    bgGradient: "linear-gradient(135deg, #fffdf0 0%, #fff3bd 100%)",
    content: [
      "Teen messages. Bas itna tha start mein.",
      "Good morning. Have you eaten? Good night.",
      "Bas itni hi baat hoti thi roz, aur phir dheere dheere bina soche hi baatein badhti gayi.",
      "Random baatein, faltu opinions, din bhar ki updates, sab kuch share hone laga.",
      "Ab toh lagta hai poora din kuch na kuch chalta hi rehta hai humari chat mein.",
      "Maine kabhi plan nahi kiya tha ki roz itni baat hogi, aur shayad tune bhi nahi.",
      "Par yahan aa gaye, bina kisi plan ke, aur ab achha lagta hai.",
      "Funny hai kaise itni chhoti si aadat itni important ban gayi ❤️",
    ],
    timeline: [
      { time: "🌅 Morning", label: "Good morning", level: 1 },
      { time: "🕐 Noon", label: "Khaana khaya?", level: 1 },
      { time: "🌙 Night", label: "Good night", level: 1 },
      { time: "🌅 Morning", label: "Morning + random thought", level: 2 },
      { time: "🕐 Noon", label: "Food check + 20 min conversation", level: 3 },
      { time: "🌆 Evening", label: "Random update from the day", level: 2 },
      { time: "🌙 Night", label: "Good night + din bhar ki baatein", level: 3 },
      { time: "⭐ Now", label: "Any time of day without a schedule", level: 5 },
    ],
  },
  {
    id: "c8",
    number: "08",
    title: "When We Both Cry",
    subtitle: "Neither of us knows how to act tough 🥹",
    type: "emotional",
    emoji: "🥹",
    color: "#9a7ee0",
    bgGradient: "linear-gradient(135deg, #f8f2ff 0%, #e7dcff 100%)",
    content: [
      "Hamesha yahi hota hai 😂",
      "Ek upset hota hai, doosra samjhaane aata hai bade calmly.",
      "Phir samjhaane wala bhi emotional ho jaata hai, aur ab dono hi rone lagte hain bina kisi ko chup karaye.",
      "Kitni baar ho chuka hai yeh, aur abhi bhi dono same hi karte hain.",
      "Badi koshish karte hain kehne ki 'main theek hoon, tu mat ro', aur phir khud hi aankhein bhar aati hain.",
      "Par yeh baat achhi bhi lagti hai, kyunki kisi aur ke liye bina wajah emotional nahi hua jaata.",
      "Chahe hum dono ko shant karana bilkul na aata ho, par jo care hai woh bilkul sach hai.",
    ],
  },
  {
    id: "c9",
    number: "09",
    title: "Brother Care, Puju Edition 😂",
    subtitle: "Quiet care without showing off",
    type: "sweet",
    emoji: "💛",
    color: "#e86f9c",
    bgGradient: "linear-gradient(135deg, #fff5fa 0%, #ffe4f0 100%)",
    content: [
      "Mazaak mein kuch bhi boloon 😂",
      "Par roz 'kha le yaar' kehna, aur mere nakhre bina chidhe sun lena.",
      "Jab main upset hoti hoon tab bhi harsh na hona, chahe main kitna bhi difficult act kar rahi hoon.",
      "Jab main bolun 'theek hoon' aur tu phir bhi samajh jaaye ki nahi hoon.",
      "Yeh sab bina bole aur bina dikhawe ke aata hai tera.",
      "Badi cheezon se zyada yahi chhoti chhoti baatein dil ko lagti hain, Mahir ❤️",
    ],
  },
  {
    id: "c10",
    number: "10",
    title: "The Things I Hope Don't Change",
    subtitle: "Something I don't say out loud often",
    type: "emotional",
    emoji: "🌟",
    color: "#4ca3dd",
    bgGradient: "linear-gradient(135deg, #eef9ff 0%, #d8f0ff 100%)",
    content: [
      "Kabhi kabhi lagta hai ki agar yeh roz wali chhoti baatein ruk gayi toh kaisa lagega.",
      "Faltu messages, khaane ki puchhtachh, bina matlab ki lambi baatein.",
      "Jab kuch bolne ko na ho tab bhi saath rehne wali comfort.",
      "Waqt ke saath sab busy ho jaate hain, life badal jaati hai, pata hai mujhe.",
      "Par dil se chahti hoon ki humara yeh bond kabhi na badle.",
      "Chahe hum kitne bhi bade ho jayein ya life kaisi bhi ho, hum hamesha ek doosre ka aise hi khayal rakhein ❤️",
    ],
  },
  {
    id: "c11",
    number: "11",
    title: "My Final Letter",
    subtitle: "Everything I wanted to say, in our language",
    type: "letter",
    emoji: "💌",
    color: "#e86f9c",
    bgGradient: "linear-gradient(135deg, #fff7f2 0%, #ffe6ef 100%)",
    content: [], // Letter content comes from BIRTHDAY_LETTER
  },
]

// ============================================================
//  BROTHER.EXE — Personality Stats, Roast/Soft Toggle & Awards
// ============================================================
export const BROTHER_EXE = {
  version: "MAHIR NOTES · Dec 5 Edition",
  stats: [
    {
      id: "drama",
      label: "Filmy Reactions",
      value: 99,
      color: "#e86f9c",
      roastLine: "One tiny disagreement starts a whole evening lecture 😂",
      truthLine: "Honestly makes even dull days a lot more entertaining.",
    },
    {
      id: "nakhra",
      label: "Nakhra & Attitude",
      value: 94,
      color: "#9a7ee0",
      roastLine: "Acts completely unbothered while quietly expecting extra attention from Puju 👑",
      truthLine: "Even with that attitude, still puts up with all my mood swings patiently.",
    },
    {
      id: "masti",
      label: "Masti & Heran Power",
      value: 100,
      color: "#ee8760",
      roastLine: "Cannot let his sister sit in peace for even five minutes 🙃",
      truthLine: "Days would honestly feel too quiet without your bakbak.",
    },
    {
      id: "food",
      label: "\"Khaana Khaya?\" Check",
      value: 100,
      color: "#45b683",
      roastLine: "Interrogates me about lunch every afternoon without fail 🍜",
      truthLine: "The way you actually worry when I forget to eat means a lot to me ❤️",
    },
    {
      id: "safeplace",
      label: "Secret Soft Side",
      value: 100,
      color: "#4ca3dd",
      roastLine: "All attitude vanishes the second Puju sounds genuinely upset 😂",
      truthLine: "Stubborn and teasing outside, yet one of the safest people I have 🤍",
    },
  ],
  quickChecks: [
    { label: "Mood Check 🔍",    reply: "Probably acting busy while waiting for another silly text from Puju 😂" },
    { label: "Food Reminder 🍕", reply: "Friendly reminder: go eat something right now before I start lecturing 🍚✨" },
    { label: "Heran Report 🐛",  reply: "Already teased Puju plenty today. Only penalty is smiling right now 🙃" },
  ],
}

export const SIBLING_AWARDS = [
  {
    id: "aw1",
    trophy: "🏆",
    title: "Best Filmy Reactions",
    badge: "Full Filmy 😂",
    color: "#ffd8ea",
    note: "Awarded for turning two-minute misunderstandings into serious evening debates.",
  },
  {
    id: "aw2",
    trophy: "🤡",
    title: "Daily Irritator",
    badge: "Still Undefeated",
    color: "#ffe5cf",
    note: "For finding new ways to make me say 'heran nai kar' practically every day.",
  },
  {
    id: "aw3",
    trophy: "👑",
    title: "Nakhrebaaz No. 1",
    badge: "Shared Title",
    color: "#e8dfff",
    note: "Okay fine, Puju definitely ties with you here, but you win today 😂",
  },
  {
    id: "aw4",
    trophy: "🤍",
    title: "My Safe Place",
    badge: "Always",
    color: "#dff6ff",
    note: "No joke for this one. Thank you for letting me just be normal around you.",
  },
]

// ============================================================
//  WHEN YOU NEED ME + UNWRITTEN RULES + RANDOM SURPRISES
// ============================================================
export const NEED_ME_CARDS = [
  {
    id: "nm-angry",
    label: "When you're angry 😤",
    color: "#ffe2d8",
    accent: "#ee8760",
    title: "Calm down first, Mahir:",
    message: "Drink some water, stop holding all that gussa in, and tell me what happened. Rant about whatever you want, Puju isn't going anywhere. Yes, I will still tease you later 😂❤️",
  },
  {
    id: "nm-tired",
    label: "When you're tired 😴",
    color: "#e9e2ff",
    accent: "#9a7ee0",
    title: "Take a break tonight:",
    message: "You don't have to figure everything out in one evening, Mahir. Put the phone down early, eat properly, get proper sleep, and handle tomorrow fresh. 🌙💛",
  },
  {
    id: "nm-heavy",
    label: "When things feel heavy 🌧️",
    color: "#ddf2ff",
    accent: "#4ca3dd",
    title: "When you go quiet:",
    message: "I know you act chill in front of people even when something bothers you. You never have to act tough with me. Quiet company or random bakbak, your sister is always here ❤️",
  },
  {
    id: "nm-hungry",
    label: "When you skipped food 🍜",
    color: "#fff3c4",
    accent: "#dda82e",
    title: "My turn to ask today:",
    message: "Usually YOU bug me about 'khaana khaya?', so aaj meri baari hai: go eat proper food right now! Don't skip meals like a stubborn kid 😂🍽️",
  },
  {
    id: "nm-bored",
    label: "When you're bored 🙃",
    color: "#daf7e8",
    accent: "#45b683",
    title: "Whenever you've got free time:",
    message: "Just send 'Oyy Puju' and you're guaranteed random nonsense, pointless debates, and nonstop teasing straight back at you ✨😂",
  },
]

export const UNWRITTEN_RULES = [
  "Saying 'heran nai kar, maris tane' never stops you, it only makes you tease harder 😂",
  "Even after a long fight, 'khaana khaya?' basically wipes the argument away.",
  "Saying 'I told you so' belongs strictly to Puju. No arguments 😌",
  "If either one actually gets hurt or upset, all ego disappears right away.",
  "Half of our chats wouldn't make any sense to anyone reading over our shoulder.",
  "First rule: Puju counts as your best birthday gift. No returns allowed 🎀",
]

export const RANDOM_SURPRISES = [
  { tag: "Honest Note 🤍", text: "You probably don't realize how much calmer I feel just knowing you're one message away." },
  { tag: "Quick Roast 😂", text: "Final rating: great brother, endless headache, still stuck keeping you." },
  { tag: "Gujarati Check 🗣️", text: "Bhai oyy, su che tare? Thodu smile kar, sari photo aavse 😂" },
  { tag: "Unspoken Note 🌙", text: "Having someone I never have to pretend in front of means way more than I say." },
  { tag: "Dare for Mahir 🎯", text: "Text Puju right now: 'Yes, you're the smartest sister.' No backing out 😂" },
  { tag: "Small Truth ✨", text: "Even after arguing over nothing, you're still the first person I want to tell random news to." },
  { tag: "Look Back 🌪️", text: "Still funny how teen messages turned into talking nonsense all day." },
  { tag: "Puju Note 💌", text: "Teasing you daily isn't slowing down anytime soon ❤️" },
]

// ============================================================
//  THINGS THAT REMIND ME OF YOU + ALT CHAT + PROMISE WALL
// ============================================================
export const REMINDS_ME_ITEMS = [
  { emoji: "🍜", title: "\"Khaana khaya?\"", story: "Cannot eat late without hearing your lecture in my head 😂" },
  { emoji: "🥶", title: "Early December Air", story: "The minute December chills start, my brain jumps straight to your birthday week 🎂" },
  { emoji: "📱", title: "Short \"Oyy\" Texts", story: "One 'Oyy' or 'Sun' is enough to know another long random chat is starting." },
  { emoji: "😤", title: "Stubborn Arguments", story: "Watching anyone argue over small things immediately reminds me of how neither of us gives in." },
  { emoji: "🎵", title: "Funny Saved Audio", story: "Half of my saved reels sit there only because I want to send them straight to you 😂" },
  { emoji: "🤍", title: "Quiet Relief", story: "That instant drop in stress when we talk, just being completely normal without overthinking." },
]

export const ALT_UNIVERSE_CHATS = [
  {
    id: "roommates",
    label: "Same-Room Sibling Energy 🏠",
    messages: [
      { from: "Mahir", text: "Subah se chup baith nahi sakti kya tu?! 😤" },
      { from: "Puju",  text: "Main toh bas shaanti se paas baithi thi 😇" },
      { from: "Mahir", text: "Haan, aur 40 baar 'Oyy sun' kisne bola?!" },
      { from: "Puju",  text: "Accha chhod... paani laa ke de, please? 🥤😂" },
      { from: "Mahir", text: "Dramabaaz kahin ki. Le. ❤️" },
    ],
  },
  {
    id: "reversal",
    label: "Parallel Universe: Calm Puju & Nakhrebaaz Mahir 🙃",
    messages: [
      { from: "Mahir", text: "Aaj baat karne ka mann nahi. Mood off hai mera. 🙄" },
      { from: "Puju",  text: "Kya hua Bhailuu Bhai, thoda smile toh kar 😇✨" },
      { from: "Mahir", text: "Nahi chahiye... pehle poori baat sun meri!" },
      { from: "Puju",  text: "Yeh ulta kaise ho gaya aaj?! Reset karo wapas 😂" },
    ],
  },
]

export const PROMISE_WALL = [
  { id: "pr1", emoji: "😂", color: "#fff3c4", text: "I'm never stopping the leg-pulling, even when we grow super old." },
  { id: "pr2", emoji: "🤍", color: "#ffd8ea", text: "Whenever life feels rough, you won't have to deal with it on your own." },
  { id: "pr3", emoji: "🍜", color: "#dff6ff", text: "I'll genuinely try eating meals on time... mostly so you stop scolding me 🙃" },
  { id: "pr4", emoji: "🌪️", color: "#e8dfff", text: "No stupid argument of ours will ever get bigger than our bond." },
  { id: "pr5", emoji: "🌟", color: "#daf7e8", text: "I'll keep rooting for you quietly, hyping you up, and still teasing you right after." },
  { id: "pr6", emoji: "🫶", color: "#ffe5cf", text: "Always stuck together in our own crazy way, Bhailuu Bhai." },
]

export const YE_KAISA_RISHTA_DATA = {
  eyebrow: "Our Bond 💫",
  title: "Ye Kaisa Rishta Hai...",
  subtitle: "Starts with teasing and bakbak, and ends in something neither of us can explain.",
  partOneBadge: "😂 Part I · Bakbak, Masti & Teasing",
  partOneParagraphs: [
    {
      text: "I swear, sometimes I wonder how one person can be this annoying and still be so close to my heart. 😂❤️ Like seriously, bhai, tane aatlo heraan karvano right aapyo kone? 🤣",
      doodle: "✨",
    },
    {
      text: "We have our own little world, full of random arguments, unexpected laughter, silly fights, endless leg-pulling, and memories that would make absolutely no sense to anyone else. 😂🫶🏻 And honestly, aapdu aa bond j alag chhe!",
      doodle: "🎈",
    },
    {
      text: "Sometimes we don't even need a reason to fight. Ek bijane heraan karva mate toh aapde reason pan nathi jota! 😂 But no matter how much we argue, there's always that unspoken care that never changes. ❤️🧿",
      doodle: "🧿",
    },
    {
      text: "You might not realise it, but little things matter. The way you make me laugh when I'm annoyed, the way ordinary moments become unforgettable, and the way we can go from fighting to laughing in literally two minutes. 😂🥹❤️",
      doodle: "🥹",
      handHighlight: true,
    },
    {
      text: "I may not say it every day, ane badhu jokes ma udaavi dau, but honestly, I'm glad you're a part of my life. Some people bring peace, some bring happiness, and then there's you… bringing happiness, headaches, and unlimited drama all together! 😂❤️",
      doodle: "😂",
    },
    {
      text: "I hope life gives you a thousand reasons to smile, people who genuinely care for you, success that makes you proud, and happiness even on your hardest days. ❤️🫂",
      doodle: "🫂",
    },
    {
      text: "And haan, don't change too much, okay? Thodi akkal vadhaari deje, pan aatlo boring pan nai bani jato! 😂🤣 Nahi toh hu fight kone jode karish? 😂",
      doodle: "🙃",
    },
    {
      text: "Maybe we don't express everything perfectly, maybe aapde ek-bijane appreciate karva karta vadhare tease kariye chhiye, but deep down, the bond and memories mean more than we can explain. ❤️🧿",
      doodle: "🤍",
    },
    {
      text: "Life ma ghana loko male, but some people become a permanent part of your favourite memories. And you're definitely one of them. ❤️♾️🫶🏻",
      doodle: "♾️",
      handHighlight: true,
    },
    {
      text: "😂❤️ Bas aaje aam j lakhvanu man thayu etle lakhi didhu, zyada emotional mat hona! 🤣 Tu toh jaane j chhe, aapdi fights, masti aur ek bijane heraan karvani aadat kyare bandh thavani nathi! 😂🫂 Pan haan, dil thi hamesha khush rehje, mast rehje ane aavi j rite hasta rehje. 🧿❤️ Baki badhu toh chaltu rehvanu! 😂✨",
      doodle: "✨",
    },
  ],
  transitionWhisper: "…and when the jokes quiet down for a second",
  partTwoBadge: "🥹 Part II · Unexplained & Always Felt",
  partTwoLead: "Ye kaisa rishta hai, pata nahi yaar… 🥹🤍",
  partTwoParagraphs: [
    {
      text: "Par usse kuch hota hai, toh wahi cheez mujhe bhi feel hone lagti hai. Maana ki hum jude hue nahi hain, phir bhi… how is this even possible? 🫠❤️🩹",
    },
    {
      text: "Agar ek gussa hai, toh doosra bhi shaant rehne ki jagah gussa ho jaata hai. Ek ro raha ho, toh doosre ki aankhon mein bhi aansu aa jaate hain. 🥺🫂",
    },
    {
      text: "Chahe kitna bhi lad lein, kisi bhi baat par, par ek hi second mein sab kuch gayab ho jaata hai. Gussa bhi tab yaad nahi rehta, jab doosre ko kuch ho jaaye. 🥹❤️",
    },
    {
      text: "Pata nahi kaisa rishta hai humara, bas kuch alag sa hai… jo samajh toh aata hai, par samjhaaya nahi jaata. 🧿🫶🏻",
    },
    {
      text: "Ek alag hi bond hai humara, bhai-behen wala… jise na naam dene ki zarurat hai, na samjhaane ki. Bas feel hota hai. 🫂❤️🩹✨",
      handHighlight: true,
    },
  ],
}

export const TEDDY_SECTION_DATA = {
  eyebrow: "A Little Gift Story 🧸💌",
  sectionTitle: "The Gift I Said No To At First",
  sectionSubtitle: "Strange how something I turned down at first became what I hold onto the most.",
  storyLead: "Some gifts become special in ways we never expect… 🧸❤️🥹",
  storyParagraphs: [
    "Jab tumne mujhe ye teddy diya tha, tab maine kitna gussa kiya tha tum par. Upar se bol diya tha, “Mujhe nahi chahiye ye sab.” 🥺❤️\nUs waqt shayad mujhe khud bhi nahi pata tha ki ek din yahi teddy mere liye itna special ban jayega.",
    "Aaj pata nahi kya badal gaya hai, par ab isse ek alag hi attachment ho gayi hai. 🫂🤍\nFunny na, jis cheez ke liye maine pehle mana kar diya tha, aaj wahi cheez mere liye sukoon ban gayi hai. 🥹❤️",
    "Maybe tumne toh bas ek teddy diya tha, but unknowingly, tumne mujhe kuch aisa diya jo ab mere lonely moments ka saathi ban gaya hai.",
    "Ab samajh aata hai ki kuch gifts ki importance humein milte hi nahi, balki waqt ke saath samajh aati hai. ❤️🩹",
    "Aur shayad sabse special baat ye hai ki ab ye teddy sirf ek teddy nahi raha. Iske saath tumhari yaad, tumhara pyaar aur ek alag hi feeling judi hui hai.",
    "Pehle kaha tha, “Mujhe nahi chahiye,” aur ab ise khud se door karne ka mann nahi karta. 🥹🧸❤️",
    "Thank you, Bhai. Shayad us waqt main tumhare gift ki feelings samajh nahi paayi, par aaj ye mere liye bahut special hai. Aur ise dene wale tum bhi. 🫶🏻❤️♾️",
  ],
  attachmentBadge: "🤍 Real Feelings, No Joke",
  attachmentParagraphs: [
    "I got emotionally attached to this teddy when I started missing you. Whenever I'm not okay, I hug it, and I keep it with me so I can always feel like you're around. 🤍",
    "You said that I sleep holding it and laughed about it, but it's genuinely not a joke for me. I really can't sleep without it sometimes. Maybe because you gave it to me, hugging it makes me feel like you're right beside me, even when you're not.",
    "It's okay if you find it funny, but these are my real feelings and emotions. 🥹❤️",
  ],
}

export const BEFORE_YOU_LEAVE = {
  title: "Before You Close This Page...",
  lines: [
    "All teasing, nakhra, and endless bakbak aside, Mahir,",
    "thank you for being someone I feel safe with without ever needing to explain why.",
    "Stay healthy, stay just like yourself, keep doing well quietly, and remember your Puju is always cheering for you.",
  ],
  hugButton: "🤗 Take a Tight Hug from Puju",
  hugMessage: "Sending the tightest hug to my favourite Pagal Bhai ❤️ Never forget how much you mean to me.",
}

// ============================================================
//  BIRTHDAY LETTER — Preserve exactly as written
// ============================================================
export const BIRTHDAY_LETTER = `Mahir,

Yaar, pata nahi humara rishta kya hai, kaise hai, aur itna alag kyun hai. Maana ki hum har waqt paas nahi hote, aur shayad humare beech jo hai usse explain karna bhi itna easy nahi hai.

Par tujhe kuch hota hai toh mujhe bhi ajeeb sa feel hone lagta hai. Kabhi tu gussa hota hai toh main bhi bina kisi reason ke gussa ho jaati hoon. Kabhi tu upset hota hai toh mera mood bhi badal jaata hai. Main yeh explain nahi kar sakti — but it happens every time.

Hum kitna bhi lad lein, kitna bhi ek-doosre ko irritate kar lein — par jab tujhe kuch hota hai na, toh mera saara gussa ek second mein gayab ho jaata hai. Us waqt bas ek cheez matter karti hai — ki tu theek hona chahiye. Baaki sab baad mein.

Tujhse milne se pehle, main itni comfortable nahi thi. Sirf baaton mein nahi — apne aap se bhi. Tere saath baat karte karte yeh discomfort khatam ho gayi. Tune mujhe realize karaya ki sab ek jaise nahi hote. Aur uss realization ne actually mujhe bahut zyada comfortable banaya — with people, with myself, with just being who I am.

Meri nakhra level, mood swings, random irritation, bina reason ke upset ho jaana — tu jaanta hai yeh sab. Aur phir bhi handle karta hai. Without harsh words. Without shutting down. The patience you have for me — I don't know where it comes from, but I'm glad it exists.

Teri 'kha le yaar' energy genuinely touching hai. Main jaanti hoon main dramatize karti hoon food ke saath, main jaanti hoon tune bahut baar kaha hai. Par tu worry karta hai. Aur that care — even when I brush it off — it matters. It always mattered.

Jo sabse khoobsurat cheez hai — yeh sab unexplained hai. Teen messages se shuru hua aur kahin aisa hua ke yeh sab kuch ho gaya. Hum explain nahi kar sakte apna bond. We fight, we laugh, we get emotional for each other, we became each other's routine completely by accident.

Pata nahi kaise, par tu mere liye sirf ek bhai nahi — balki woh insaan hai jiske saath mera ek alag hi connection hai. Shayad hum kabhi is bond ko properly explain na kar paayein. Par feel zaroor karte hain.

Bas hamesha khush rehna, Mahir. Life mein jo bhi chahiye, tujhe mile. Har difficult phase se tu nikal paaye. Aur jab kabhi sab kuch difficult lage, toh yaad rakhna ki koi hai jo tere liye dil se care karta hai.

Chahe kitna bhi lad lein, kitni bhi baar gussa ho jaayein — tu hamesha meri life ke sabse special logon mein se ek rahega.

Tari birthday par gift karta thodu alag karvanu hatu, etle aa nani si duniya banavi chhe. 😂❤️

Aapni memories, random bakbak, ladai-jhagda ane e badhi moments je aapna bond ne aapno banave chhe.

I hope our bond always stays this way — a little crazy, a little emotional, full of fights, laughter, care, and a kind of understanding that we will never be able to explain.

Happy Birthday, my favourite Pagal Bhai. ❤️

— Bhailuu`

// ============================================================
//  SECRET MESSAGE
// ============================================================
export const SECRET_MESSAGE = `Okay so you actually found this 👀

You clicked around enough to get here, which is honestly so like you, Mahir.

One thing I didn't put in the main letter:

With very few people do I feel like I don't have to watch every word or act a certain way. With you, I can just talk normally as myself.

Heran karvalo, fights karnavalo, khaana ke liye puchhvalo, and still one of the most genuinely comforting people in my life.

That's honestly rare, and I don't forget it.

Happy Birthday, Bhailuu Bhai 😂❤️

Hamesha aise hi rehna. Aur haan, kha le 😂

- Teri SISTU`

// ============================================================
//  1. BROTHER SONGS — Curated 30s Preview Playlist Starter
// ============================================================
export const BROTHER_SONGS_STARTER = [
  {
    id: 'song-1',
    title: 'Tera Yaar Hoon Main',
    artist: 'Arijit Singh · Keepsake',
    mood: 'Nostalgic ❤️',
    style: 'vinyl',
    accent: '#e86f9c',
    bgGradient: 'linear-gradient(145deg, #fff0f7 0%, #ffd9eb 100%)',
    previewStart: 0,
    note: 'Even after a hundred silly fights, you are still my safest person in any room ❤️',
    synthPreset: 'warm',
  },
  {
    id: 'song-2',
    title: 'Phoolon Ka Taaron Ka',
    artist: 'Classic Sibling Tune',
    mood: 'Sweet & Old-School',
    style: 'cassette',
    accent: '#ee8760',
    bgGradient: 'linear-gradient(145deg, #fff6ec 0%, #ffe0cb 100%)',
    previewStart: 0,
    note: 'A little cheesy yeah, so don’t smile too wide while listening 😂📼',
    synthPreset: 'nostalgic',
  },
  {
    id: 'song-3',
    title: 'Pagal Bhai Energy',
    artist: 'Full Masti Track',
    mood: 'Pure Bakbak 😂',
    style: 'polaroid',
    accent: '#9a7ee0',
    bgGradient: 'linear-gradient(145deg, #f5efff 0%, #e1d5ff 100%)',
    previewStart: 0,
    note: 'The exact vibe of you poking me nonstop until I yell "heran nai kar, maris tane!"',
    synthPreset: 'playful',
  },
  {
    id: 'song-4',
    title: 'December Evening Calm',
    artist: 'Quiet Night Track',
    mood: 'Soft & Emotional 🌙',
    style: 'cd',
    accent: '#4ca3dd',
    bgGradient: 'linear-gradient(145deg, #eff9ff 0%, #d5eeff 100%)',
    previewStart: 0,
    note: 'For the quiet evenings when neither of us has to explain why we care 🤍',
    synthPreset: 'dreamy',
  },
  {
    id: 'song-5',
    title: 'Khaana Khaya?',
    artist: 'Puju & Mahir Daily Check',
    mood: 'Daily Routine 🍜',
    style: 'ticket',
    accent: '#45b683',
    bgGradient: 'linear-gradient(145deg, #f0fff7 0%, #d4f7e4 100%)',
    previewStart: 0,
    note: 'Every single afternoon without fail. Skip food once and the lecture starts 😂🎶',
    synthPreset: 'breezy',
  },
]

// ============================================================
//  2. TOM & JERRY SIBLING ARENA DATA
// ============================================================
export const TOM_JERRY_SCENES = [
  {
    id: 'chase',
    tab: '🧀 The Daily Chase',
    catLine: 'Bas kar chhoti! Subah se piche padi hai!! 😾',
    mouseLine: 'Main toh kuch kar hi nahi rahi, tu khud chidh raha hai 😝🧀',
    caption: 'Half our day goes in one teasing and the other chasing back with filmy dialogues.',
    sfx: 'ZOOOOM! 💨',
    badge: 'Episode #01 · Endless Teasing',
  },
  {
    id: 'heran',
    tab: '😜 Heran Mode',
    catLine: 'Subah se mood kharab kar rahi hai... HERAN NAI KAR!! 🗯️',
    mouseLine: 'Bhai oyy, su che tare? Main toh bas saans le rahi thi 😂😇',
    caption: 'Bothering you for zero reason is basically Puju’s favourite daily exercise.',
    sfx: 'POKE! POKE! 👆',
    badge: 'Episode #02 · Daily Irritator',
  },
  {
    id: 'backfire',
    tab: '🪤 Stubborn Trap',
    catLine: 'Dekh lena main sahi niklunga... wait kya bol diya maine 💫',
    mouseLine: 'HAHAHAHAHA! Bola tha na Puju se jeetna mushkil hai 🏆🤣',
    caption: 'Both stubborn. Both dramatic. Neither admits defeat even when clearly wrong.',
    sfx: 'BOING!! 💥',
    badge: 'Episode #03 · Zero Sorrys',
  },
  {
    id: 'truce',
    tab: '🤍 2-Sec Truce',
    catLine: 'Oyy udaas kyun lag rahi hai? Chhod ladai... khaana khaya pehle? 😿🧀',
    mouseLine: 'Din bhar Tom banta hai phir aise pighal jaata hai 🥹❤️',
    caption: 'Tom & Jerry act like enemies all day, until one of them actually seems low.',
    sfx: 'TRUCE ❤️✨',
    badge: 'Episode #04 · Unbreakable Bond',
  },
]

export const TOM_JERRY_STRIP = [
  {
    panel: 'SCENE A',
    title: 'Right Before a Fight',
    emoji: '😈',
    bubbleCat: 'Aaj bilkul masti mat karna.',
    bubbleMouse: '*stares quietly and pokes anyway* 👀',
    bg: '#fff3c4',
  },
  {
    panel: 'SCENE B',
    title: 'Middle of the Argument',
    emoji: '🌪️',
    bubbleCat: 'Tu bilkul pagal hai!',
    bubbleMouse: 'Tu double pagal! Apne kaam se kaam rakh ✋😤',
    bg: '#ffd8ea',
  },
  {
    panel: 'SCENE C',
    title: 'When Someone Seems Low',
    emoji: '🫶',
    bubbleCat: 'Oyy sab theek hai na? Chup kyun baithi hai aise?',
    bubbleMouse: 'Pagal bhai. Thank you for always noticing 🥹🤍',
    bg: '#daf7e8',
  },
]

// ============================================================
//  3. OUR MEMORIES SCRAPBOOK SPREADS
// ============================================================
export const OUR_MEMORIES_SPREADS = [
  {
    id: 'spread-1',
    chapterTag: 'Page 01 · How It Started',
    dateLabel: 'Teen Messages Era 📱',
    title: 'How three quick check-ins turned into a whole daily habit',
    story: 'Neither of us planned it. Good morning, khaana khaya, good night. Then one day skipping it felt off.',
    doodle: '☀️',
    paperTint: '#fff5fa',
    sticker: '“Somehow talking to you just became part of my whole day” 🤭',
  },
  {
    id: 'spread-2',
    chapterTag: 'Page 02 · Rare Calm Frames',
    dateLabel: 'Bakbak Days 📸',
    title: 'The rare moments where neither of us is arguing for five seconds',
    story: 'Half our photos look calm only because someone clicked right before another random debate started 😂',
    doodle: '🎞️',
    paperTint: '#fff9e6',
    sticker: 'Zero arguing for 5 straight seconds ✨',
  },
  {
    id: 'spread-3',
    chapterTag: 'Page 03 · Safe Space',
    dateLabel: 'Real Moments 🌙',
    title: 'Times you stayed patient through all my random mood swings',
    story: 'You never made me feel weird for overthinking, crying, or acting difficult. Being completely normal around you felt easy.',
    doodle: '🫂',
    paperTint: '#eff8ff',
    sticker: 'Some people feel close no matter where they are 🤍',
  },
  {
    id: 'spread-4',
    chapterTag: 'Page 04 · More Ahead',
    dateLabel: 'Dec 5 & Beyond 🎂',
    title: 'All the clips, random photos, and silliness still left to add',
    story: 'Keep tossing our random pictures and short clips into this album whenever we take new ones.',
    doodle: '🎬',
    paperTint: '#effcf4',
    sticker: 'Add new photos or clips anytime right here 🌟',
  },
]

// ============================================================
//  4. THINGS THAT REMIND ME OF YOU — Interactive Keepsake Board
// ============================================================
export const REMINDS_ME_BOARD = [
  {
    id: 'rm-1',
    category: 'Dialogues',
    shape: 'ticket',
    icon: '🍜',
    title: '"Khaana Khaya?" Check',
    accent: '#ee8760',
    tint: '#fff1e8',
    teaser: 'Afternoon food check',
    memory: 'Honestly cannot eat lunch super late without hearing you scold me in my head 😂',
    surpriseTitle: 'Quiet Truth 💌',
    surpriseNote: 'I act annoyed whenever you lecture me about meals, par honestly, having you care that much feels really good.',
    reactionLabel: 'Guilty of caring 😂❤️',
  },
  {
    id: 'rm-2',
    category: 'Dialogues',
    shape: 'bubble',
    icon: '🗣️',
    title: '"Bhai Oyy, Su Che Tare?"',
    accent: '#e86f9c',
    tint: '#ffeaf3',
    teaser: 'Instant mood switch',
    memory: 'Anytime someone starts with "Oyy", my brain goes straight back to teasing you in Gujarati.',
    surpriseTitle: 'Our Line 😜',
    surpriseNote: 'Saying "heran nai kar, maris tane" never scares you anyway, it just makes you laugh more.',
    reactionLabel: 'So accurate 💯',
  },
  {
    id: 'rm-3',
    category: 'Objects',
    shape: 'polaroid',
    icon: '🧸',
    title: 'The Teddy Bear',
    accent: '#9a7ee0',
    tint: '#f3edff',
    teaser: 'Said no first, kept forever',
    memory: 'Whenever I feel low or miss you, hugging it genuinely feels like you are right here beside me 🤍',
    surpriseTitle: 'Real Feeling 🥹',
    surpriseNote: 'You laughed knowing I sleep holding it, par sachi ma it brings so much sukoon.',
    reactionLabel: 'Most special gift 🫂',
  },
  {
    id: 'rm-4',
    category: 'Moments',
    shape: 'stamp',
    icon: '📅',
    title: 'Early December Cold',
    accent: '#4ca3dd',
    tint: '#eaf6ff',
    teaser: 'Dec 5 right around the corner',
    memory: 'The second chilly December mornings start, all I think about is pulling your leg for your birthday week 🎂✨',
    surpriseTitle: 'Dec 5 Tradition 🎈',
    surpriseNote: 'Every December deserves extra teasing and at least one proper honest letter from your Puju.',
    reactionLabel: 'Countdown on 🎉',
  },
  {
    id: 'rm-5',
    category: 'Songs',
    shape: 'coaster',
    icon: '🎧',
    title: 'Goofy Saved Reels',
    accent: '#dda82e',
    tint: '#fff8d9',
    teaser: 'Saved just for you',
    memory: 'Half the weird reel audios in my saved folder only exist because my first thought was to send them to you 😂',
    surpriseTitle: 'Reels Forever 📱',
    surpriseNote: 'No matter how random the joke is, I know you will match the stupidity immediately.',
    reactionLabel: 'Sending more soon 😂📲',
  },
  {
    id: 'rm-6',
    category: 'Habits',
    shape: 'pebble',
    icon: '😤',
    title: 'Zero-Logic Debates',
    accent: '#45b683',
    tint: '#e9fcf2',
    teaser: 'Both too stubborn',
    memory: 'Watching two people argue over completely pointless details always reminds me of us not backing down.',
    surpriseTitle: 'Small Confession 🏆',
    surpriseNote: 'Funny thing is neither of us even remembers how the fight started ten minutes later.',
    reactionLabel: 'Classic us 🤣',
  },
  {
    id: 'rm-7',
    category: 'Objects',
    shape: 'ticket',
    icon: '📱',
    title: 'Short "Oyy Sun" Texts',
    accent: '#e86f9c',
    tint: '#ffecf5',
    teaser: 'Means 45 mins gone',
    memory: 'Seeing one random ping with zero context already tells me nonsense bakbak or big news is loading.',
    surpriseTitle: 'Always Opening Fast ⚡',
    surpriseNote: 'Even on hectic days, seeing your name pop up makes me pause and check right away.',
    reactionLabel: 'Always replying 👀🤍',
  },
  {
    id: 'rm-8',
    category: 'Moments',
    shape: 'polaroid',
    icon: '☔',
    title: 'When Both End Up Crying',
    accent: '#9a7ee0',
    tint: '#f2ecff',
    teaser: 'Zero chill, full love',
    memory: 'Whenever something heavy happens and both of us fail to act strong, it hits how close this bond really is.',
    surpriseTitle: 'Ye Kaisa Rishta Hai 🧿',
    surpriseNote: 'Distance never stopped you from hearing when my voice sounded off. Thank you for noticing.',
    reactionLabel: 'Felt without saying ✨',
  },
  {
    id: 'rm-9',
    category: 'Songs',
    shape: 'coaster',
    icon: '🎶',
    title: 'Quiet Late-Night Songs',
    accent: '#39b2aa',
    tint: '#e6fbf8',
    teaser: 'Calm night vibe',
    memory: 'Soft slow songs remind me of how comfortable it feels talking to you without filtering myself.',
    surpriseTitle: 'Thank You 🌙',
    surpriseNote: 'Opening up comfortably never came easily to me before. You made that feel completely natural.',
    reactionLabel: 'Peaceful feeling 🤍🎶',
  },
]

// ============================================================
//  5. OUR SIBLING CHAOS — Comic-Book Episodes & Mixer
// ============================================================
export const SIBLING_CHAOS_PANELS = [
  {
    id: 'comic-1',
    span: 'wide',
    issueTag: 'ISSUE #01 · TEASE MODE',
    title: 'Bhai Oyy, Su Che Tare?!',
    bg: 'linear-gradient(135deg, #fff5cc 0%, #ffe6ef 100%)',
    sfx: 'BAM!! 💥',
    accent: '#e86f9c',
    beats: [
      { who: 'Puju', text: 'Bhai oyy, aaj shaanti se rehne de please 😇', align: 'left' },
      { who: 'Mahir', text: 'Maine toh kuch bola hi nahi... *smiles knowingly* 👀', align: 'right' },
      { who: 'Puju', text: 'TERA DEKHNA HI KAFI HAI!! Heran nai kar, maris tane!! 😤', align: 'left' },
    ],
    footerNote: 'Seconds before teasing resumed: roughly 10 😂',
    secretTruth: 'Real talk: Two minutes after threatening him, still ends up laughing with him.',
  },
  {
    id: 'comic-2',
    span: 'normal',
    issueTag: 'ISSUE #02 · FOOD CHECK',
    title: 'Mission: Khaana Khaya?',
    bg: 'linear-gradient(135deg, #e5f5ff 0%, #eef0ff 100%)',
    sfx: 'CAUGHT! 🍜',
    accent: '#4ca3dd',
    beats: [
      { who: 'Mahir', text: 'Seedha bata. Khaana khaya ya abhi bhi nakhre chal rahe? 🤨', align: 'right' },
      { who: 'Puju', text: 'Bas abhi 10 minute mein kha rahi hoon... *5 hours later* 🙈', align: 'left' },
      { who: 'Mahir', text: 'AAJ TU LECTURE SUN KE RAHEGI PUJU!! 📢🍚', align: 'right' },
    ],
    footerNote: 'Nobody cares about meals harder than this Pagal Bhai.',
    secretTruth: 'Real talk: Annoying when he scolds, quietly sweet every single day ❤️',
  },
  {
    id: 'comic-3',
    span: 'normal',
    issueTag: 'ISSUE #03 · MOOD SWINGS',
    title: 'Anytime Mood Flips',
    bg: 'linear-gradient(135deg, #f3ebff 0%, #ffe8df 100%)',
    sfx: 'ZAP! ⚡',
    accent: '#9a7ee0',
    beats: [
      { who: 'Puju', text: 'Mat bol kuch. Sab annoying hai. Mujhe rona aa raha hai bina baat 😭', align: 'left' },
      { who: 'Mahir', text: 'Theek hai, shant ho ja. Main yahi hoon. Kuch chahiye ya bas baat karun? 🤍', align: 'right' },
    ],
    footerNote: 'No judgment. No awkwardness. Just patience.',
    secretTruth: 'Real talk: Thank you for handling my random moods without ever snapping at me.',
  },
  {
    id: 'comic-4',
    span: 'wide',
    issueTag: 'ISSUE #04 · INSTANT MAKEUP',
    title: 'When Being Mad Just Disappears',
    bg: 'linear-gradient(135deg, #dff9ec 0%, #fff7da 100%)',
    sfx: 'POOF! 🤍',
    accent: '#45b683',
    beats: [
      { who: 'Puju', text: 'Main baat nahi kar rahi tere se ek hafte tak! Bye!! 😡', align: 'left' },
      { who: 'Mahir', text: 'Wait, tu theek hai na? Aaj teri aawaz alag kyun lag rahi? 🥺', align: 'right' },
      { who: 'Puju', text: 'Ladai cancel!! Kya hua bata pehle, Pagal Bhai 🥹🫂', align: 'left' },
    ],
    footerNote: 'How long gussa lasts when one of us is upset: zero seconds ❤️',
    secretTruth: 'Real talk: Ye kaisa rishta hai? Chahe kitna bhi lad lein, care hamesha jeet jaati hai.',
  },
]

export const CHAOS_MIXER_PRESETS = {
  starters: ['Puju poked him out of nowhere', 'Mahir replied three minutes late', 'A silly argument started over nothing', 'Gujarati teasing mode turned on'],
  comebacks: ['"Heran nai kar, maris tane!! 😂"', '"Main toh bilkul shareef hoon 😇"', '"Pehle yeh bata khaana khaya? 😤"', '"Apne kaam se kaam rakh Pagal Bhai!"'],
  endings: ['5 mins later sending reels like nothing happened 🤪', 'Both claim they won and laugh anyway 😂', 'Ends with "theek hai, kha le yaar ❤️"', 'Forgot why we were even mad 🎂'],
}
