import { Project } from '../models/project.interface';

/**
 * Portfolio projects. Edit this file to add, remove or reorder projects.
 * `isFeatured: true` projects get a full case-study block and need a `thumbnailUrl`;
 * the rest appear in the compact "Also built" index. Featured projects must come first.
 */
export const PROJECTS: readonly Project[] = [
  {
    id: 'zgulit',
    title: 'ZGulit',
    description:
      'Ethiopian e-commerce marketplace built to stay fast on slow connections, now at 50,000+ downloads across Google Play and the App Store.',
    longDescription:
      'The problem:\nZGulit is an e-commerce marketplace for Ethiopian shoppers, and mobile connections in Ethiopia are often slow. A catalogue app that loads everything at full size feels broken on a connection like that, so the app had to be fast before it was anything else.\n\nThe decision that mattered:\nI treated speed as a question of how many bytes each screen needs. On a slow connection the wait is the download, not the app, so the biggest gains came from sending less and never sending the same thing twice, not from tuning widgets.\n- Product feeds load one page at a time, so the first screen appears without waiting for the whole catalogue.\n- The API returns only the fields each screen shows, which keeps every response small.\n- Images are resized and compressed, so each photo is much lighter than the original.\n- Images are cached on the phone, so scrolling back or reopening the app does not download them again.\n\nMy role:\nI was Lead Mobile & Backend Engineer at Ethio Clicks and led the Flutter front end and its integration with the backend APIs.\n\nThe result:\nZGulit has scaled to 50,000+ downloads across Google Play and the App Store.',
    thumbnailUrl: 'assets/images/projects/zgulit/screen-1.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.ethioclicks.zegulit',
    appStoreUrl: 'https://apps.apple.com/app/id6449540249',
    techStack: ['Flutter', 'Supabase', 'Firebase', 'Google Maps'],
    isFeatured: true,
    tint: '#fbefc7',
    metric: {
      value: '50,000+',
      label: 'downloads',
    },
    icon: 'assets/images/projects/zgulit/icon.webp',
    screenshots: [
      'assets/images/projects/zgulit/screen-1.webp',
      'assets/images/projects/zgulit/screen-2.webp',
      'assets/images/projects/zgulit/screen-3.webp',
      'assets/images/projects/zgulit/screen-4.webp',
    ],
    videoUrl: 'assets/videos/zgulit/demo.mp4',
  },
  {
    id: 'travel-tribe',
    title: 'Travel Tribe',
    description:
      'Social travel app that connects travelers and locals through hangouts, groups, events and shared plans.',
    longDescription:
      "Engineering Highlights:\n- Architected and published to Google Play and the App Store.\n- Deep REST API integration, secure storage and persistent state management.\n- Stripe payments, live chat and push notifications.\n\nAbout the app:\nBuilt with a .NET Core backend and Flutter frontend. Travel Tribe is a full-stack solution for modern travelers. It handles complex social data, real-time updates, and cross-platform synchronization.\n\nTravel Tribe transforms solo travel into shared discovery by helping you meet people who share your passions—wherever you go. Whether you're exploring a new city or just passing through, Travel Tribe makes it easy to connect with fellow travelers and locals in real time.\n\nKey Features:\nHangouts: Instantly join or start casual meetups nearby—grab coffee, explore the city, or just chat.\n\nGroups & Events: Discover interest-based communities and attend local events like hikes, rooftop meetups, or language exchanges.\n\nTravel Buddies: Match with travelers who share your vibe, itinerary, and pace for seamless adventures together.\n\nExperiences & Offers: Post your ideal travel plans and receive personalized offers from locals who want to join or guide you.\n\nTopics & Advice: Ask questions, explore travel topics by city or interest, and subscribe to updates from real travelers.",
    thumbnailUrl: 'assets/images/projects/travel-tribe/screen-1.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.LifeHacks.hangout.dev',
    appStoreUrl: 'https://apps.apple.com/app/id6746623152',
    techStack: [
      'Flutter',
      '.NET Core',
      'REST API',
      'PostgreSQL',
      'Socket',
      'Stripe',
      'Google Maps',
      'Firebase Analytics',
    ],
    isFeatured: true,
    tint: '#e8e2f5',
    icon: 'assets/images/projects/travel-tribe/icon.webp',
    screenshots: [
      'assets/images/projects/travel-tribe/screen-1.webp',
      'assets/images/projects/travel-tribe/screen-2.webp',
      'assets/images/projects/travel-tribe/screen-3.webp',
      'assets/images/projects/travel-tribe/screen-4.webp',
    ],
  },
  {
    id: 'shalom-melbourne',
    title: 'Shalom Melbourne',
    description:
      'Community events app with a live calendar, push notifications and one-tap sync to the device calendar.',
    longDescription:
      "My Role:\nI owned the project end to end: API design, database modeling and deployment to both Google Play and the App Store.\n\nAbout the app:\nBuilt with a .NET Core backend and Flutter frontend. This application features a visually engaging calendar for browsing upcoming events, integrated with a push notification system for instant updates. It allows for seamless synchronization by saving events directly to the device's native calendar and maintains real-time communication through live announcements and status alerts.",
    thumbnailUrl: 'assets/images/projects/shalom-melbourne/screen-1.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.softwarebuilders.noticeboard',
    appStoreUrl: 'https://apps.apple.com/app/id6757656284',
    techStack: [
      'Flutter',
      '.NET Core',
      'REST API',
      'PostgreSQL',
      'Socket',
      'Google Meets',
      'Firebase Analytics',
    ],
    isFeatured: true,
    tint: '#d9e0f2',
    icon: 'assets/images/projects/shalom-melbourne/icon.webp',
    screenshots: [
      'assets/images/projects/shalom-melbourne/screen-1.webp',
      'assets/images/projects/shalom-melbourne/screen-2.webp',
      'assets/images/projects/shalom-melbourne/screen-3.webp',
    ],
  },
  {
    id: 'kine-tbeb',
    title: 'Kine Tbeb (Art for Children)',
    description:
      '10,000+ Downloads. Nurturing faith and creativity for the Ethiopian Orthodox Tewahedo Church.',
    longDescription:
      "My Role:\nI designed, developed and published the app end to end: UI/UX design, REST API consumption and the Play Store release. It has reached 10,000+ downloads.\n\nAbout the app:\nLiterary training (Yesine sihuf maseltegna) is a mobile application designed to nurture and educate children within the Ethiopian Orthodox Tewahedo Church tradition. The app provides a rich collection of spiritual, cultural, and educational content tailored to help children grow in their faith, understanding of their heritage, and creative abilities.\n\nKey Features:\n\nSpiritual Teachings\nWell-organized lessons that teach children Orthodox Christian faith, values, and traditions in an engaging and child-friendly format.\n\nInteractive Learning\nFun and creative activities that promote learning about Ethiopia's culture, language, and art while strengthening spiritual growth.\n\nRich Content Library\nExplore poems, Bible stories, hymns, riddles, and moral lessons—all thoughtfully curated for children.\n\nEducational Tools\nLearn about colors, reading, basic skills, and more. The app supports early learning and prepares children for school and life.\n\nSupport for Orthodox Literature\nConnect children with the works of Orthodox Christian authors and teachers. Discover writings that are spiritually uplifting and culturally relevant.\n\nAdditional Information:\nDeveloped by Oriyares in collaboration with the Addis Ababa Archdiocese of the Ethiopian Orthodox Tewahedo Church, this app reflects the values of Debre Mehret St. Michael Cathedral's Sunday School Children's Division. It aims to provide an immersive spiritual and cultural experience, inspiring children to embrace their faith and heritage.\n\nEmpower your child with faith, culture, and creativity. Download Art for Children (Kine Tbeb Lehtsanat) today!",
    thumbnailUrl: 'assets/images/projects/kine-tbeb/screen-1.webp',
    techStack: ['Flutter', 'REST API', 'Provider', 'SQLite'],
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.oriyares.kine_tbeb_lehtsanat',
    proof: {
      label: 'Certificate from the church Sunday school (Amharic)',
      url: 'assets/images/proof/kine-tbeb-certificate.webp',
    },
    isFeatured: true,
    tint: '#efe3cf',
    metric: {
      value: '10,000+',
      label: 'downloads',
    },
    icon: 'assets/images/projects/kine-tbeb/icon.webp',
    screenshots: [
      'assets/images/projects/kine-tbeb/screen-1.webp',
      'assets/images/projects/kine-tbeb/screen-2.webp',
      'assets/images/projects/kine-tbeb/screen-3.webp',
      'assets/images/projects/kine-tbeb/screen-4.webp',
    ],
    videoUrl: 'assets/videos/kine-tbeb/demo.mp4',
  },
  {
    id: 'nf-store',
    icon: 'assets/images/projects/nf-store/icon.webp',
    title: 'NF Store (NF Market)',
    description:
      "Founded and launched a fashion dropshipping platform with buyer-seller chat, quoting and order management. Live and supporting a women's clothing business.",
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.milestone.nfstore',
    webUrl: 'https://nf-store-app.pages.dev/',
    techStack: ['Flutter', 'Cloudflare Pages'],
    isFeatured: true,
    longDescription:
      "What I built:\nI founded NF Store and built it end to end: a Flutter app and a website on Cloudflare Pages for a women's clothing retail business, with buyer-seller chat, quoting and order management.\n\nWhat shoppers get:\n- Browse by category, search, and pre-order items.\n- Chat with the seller to get a quote and follow an order.\n- English and Amharic, in a light or a dark theme.",
    thumbnailUrl: 'assets/images/projects/nf-store/desktop-shop.webp',
    screenshots: [
      'assets/images/projects/nf-store/desktop-shop.webp',
      'assets/images/projects/nf-store/phone-product.webp',
      'assets/images/projects/nf-store/phone-shop.webp',
      'assets/images/projects/nf-store/phone-search.webp',
      'assets/images/projects/nf-store/phone-preorder.webp',
      'assets/images/projects/nf-store/phone-amharic.webp',
      'assets/images/projects/nf-store/phone-dark.webp',
    ],
    screensLayout: 'desktop-phone',
    videos: [
      {
        label: 'Desktop',
        url: 'assets/videos/nf-store/desktop.mp4',
        poster: 'assets/images/projects/nf-store/desktop-shop.webp',
      },
      {
        label: 'Phone',
        url: 'assets/videos/nf-store/phone.mp4',
        poster: 'assets/images/projects/nf-store/phone-shop.webp',
      },
    ],
    tint: '#e9e4d9',
  },
  {
    id: 'awra-delivery-driver',
    title: 'Awra Delivery Driver',
    description:
      'Flutter driver app for a motorbike logistics and ride-hailing platform, with live GPS location tracking and trip management, built ahead of the Google Play launch.',
    longDescription:
      "Awra Delivery Driver is the driver application for Awra Delivery's motorbike logistics and ride-hailing platform. I built it in Flutter during my full-time role at Awra Delivery, implementing live driver GPS location tracking and trip management ahead of the Google Play Store launch.",
    thumbnailUrl: 'assets/images/projects/awra-delivery/home.webp',
    icon: 'assets/images/projects/awra-delivery/icon.webp',
    videoUrl: 'assets/videos/awra-delivery/demo.mp4',
    techStack: [
      'Flutter',
      'REST API',
      'Bloc',
      'SQLite',
      'Socket',
      'Google Maps',
      'Firebase Analytics',
      'Live tracking',
    ],
    isFeatured: true,
    screenshots: [
      'assets/images/projects/awra-delivery/home.webp',
      'assets/images/projects/awra-delivery/map.webp',
    ],
    tint: '#fbe6d6',
  },
  {
    id: 'the-program-agency',
    title: 'The Program Agency App',
    description:
      'Members app for a TikTok creator agency: a live leaderboard, a battles calendar, a member directory and a creator marketplace.',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.buildanappfactory.theprogram',
    appStoreUrl: 'https://apps.apple.com/app/id6760728390',
    techStack: ['Flutter'],
    isFeatured: true,
    longDescription:
      'My Role:\nI built the app as a client project for Build an App Factory and published it to Google Play and the App Store.\n\nAbout the app:\nThe Program is a members app for an elite TikTok agency. Creators track their standing on a live leaderboard, follow a battles calendar, browse the member directory and use the creator marketplace.',
    icon: 'assets/images/projects/the-program/icon.webp',
    thumbnailUrl: 'assets/images/projects/the-program/welcome.webp',
    screenshots: [
      'assets/images/projects/the-program/welcome.webp',
      'assets/images/projects/the-program/battles.webp',
      'assets/images/projects/the-program/rankings.webp',
      'assets/images/projects/the-program/network.webp',
    ],
    tint: '#d8f1ec',
  },
  {
    id: 'at-peace',
    title: 'At Peace',
    description:
      'Home companion services app: customers book companion care, housekeeping and rides, and staff manage their jobs and schedules.',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.buildanappfactory.atpeaceapp',
    appStoreUrl: 'https://apps.apple.com/app/id6794065097',
    techStack: ['Flutter'],
    isFeatured: true,
    longDescription:
      'My Role:\nI built this Flutter app as a client project for Build an App Factory and published it to Google Play and the App Store.\n\nAbout the app:\nAt Peace offers home companion services. Customers browse companion care and housekeeping, send an inquiry, and request rides, including wheelchair-accessible vehicles. Staff use an employee dashboard for upcoming jobs, schedules and logs, and admins manage access requests, bookings and announcements.',
    icon: 'assets/images/projects/at-peace/icon.webp',
    thumbnailUrl: 'assets/images/projects/at-peace/companion.webp',
    screenshots: [
      'assets/images/projects/at-peace/companion.webp',
      'assets/images/projects/at-peace/admin.webp',
      'assets/images/projects/at-peace/welcome.webp',
      'assets/images/projects/at-peace/homekeeping.webp',
      'assets/images/projects/at-peace/rides.webp',
      'assets/images/projects/at-peace/employee.webp',
      'assets/images/projects/at-peace/cleaning.webp',
    ],
    tint: '#dfe9fb',
  },
  {
    id: 'bka-conference',
    title: 'BKA Conference App',
    description:
      'Companion app for the BKA Weekend conference: classes, a community feed, presenters and a lost-and-found board.',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.buildanappfactory.bkaApp',
    appStoreUrl: 'https://apps.apple.com/app/id6780755367',
    webUrl: 'https://bka-app-2f3bc.web.app/',
    techStack: ['Flutter'],
    isFeatured: true,
    longDescription:
      'My Role:\nI built this Flutter app as a client project for Build an App Factory and published it to Google Play, the App Store and the web.\n\nAbout the app:\nThe BKA Weekend app is for conference attendees. It has class listings, a community feed, presenter profiles and a lost-and-found board, and it also runs as a web app.',
    icon: 'assets/images/projects/bka-conference/icon.webp',
    thumbnailUrl: 'assets/images/projects/bka-conference/screen-1.webp',
    screenshots: [
      'assets/images/projects/bka-conference/screen-1.webp',
      'assets/images/projects/bka-conference/screen-2.webp',
    ],
    tint: '#e6d9ee',
  },
  {
    id: 'ford-ent-magazine',
    title: 'Ford Ent Magazine',
    description:
      'Magazine app with a video channel, a creative-brands directory and a music catalog, built for Build an App Factory.',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.fordentmag.fordentmag',
    appStoreUrl: 'https://apps.apple.com/app/id6749602653',
    techStack: ['Flutter'],
    isFeatured: true,
    longDescription:
      'My Role:\nI built this Flutter app as a client project for Build an App Factory and published it to Google Play and the App Store.\n\nAbout the app:\nThe Ford Ent Magazine app brings its content together in one place: featured videos on FordMag TV, a directory of creative brands, and a music catalog.',
    icon: 'assets/images/projects/ford-ent-magazine/icon.webp',
    thumbnailUrl: 'assets/images/projects/ford-ent-magazine/screen-1.webp',
    screenshots: [
      'assets/images/projects/ford-ent-magazine/screen-1.webp',
      'assets/images/projects/ford-ent-magazine/screen-2.webp',
      'assets/images/projects/ford-ent-magazine/screen-3.webp',
      'assets/images/projects/ford-ent-magazine/screen-4.webp',
      'assets/images/projects/ford-ent-magazine/screen-5.webp',
    ],
    tint: '#f2dbe2',
  },
  {
    id: 'tasklandia',
    title: 'Tasklandia',
    description:
      'Gamified productivity app for solopreneurs: every task earns points, streaks and real-world rewards.',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.tasklandia.ambitiousdesignlab',
    appStoreUrl: 'https://apps.apple.com/app/id6751498085',
    techStack: ['FlutterFlow'],
    isFeatured: true,
    longDescription:
      'My Role:\nI built the app in FlutterFlow and published it to Google Play and the App Store.\n\nAbout the app:\nTasklandia is a productivity game for solopreneurs. Every task earns points, keeping a streak levels you up, and you set your own real-world rewards. You can also connect with other business owners, build a team and cheer each other on.',
    icon: 'assets/images/projects/tasklandia/icon.webp',
    thumbnailUrl: 'assets/images/projects/tasklandia/screen-4.webp',
    screenshots: [
      'assets/images/projects/tasklandia/screen-4.webp',
      'assets/images/projects/tasklandia/screen-5.webp',
      'assets/images/projects/tasklandia/screen-3.webp',
      'assets/images/projects/tasklandia/screen-6.webp',
    ],
    tint: '#efe7d6',
  },
  {
    id: 'co-habit',
    icon: 'assets/images/projects/co-habit/icon.webp',
    title: 'CoHabit',
    description:
      'Habit tracker for friends and teams: shared groups, a weekly leaderboard and streak calendars.',
    longDescription:
      'About the app:\nCoHabit is a habit tracker built around social accountability. You create private groups with friends, family or colleagues and track progress together in real time, on shared group goals or on private habits of your own.\n\nWhat it does:\n- A weekly leaderboard that builds up to a Sunday finale and a weekly winner\n- Rolling seven-day calendars for a quick look at your streaks\n- Historical archives to look back over months or years',
    thumbnailUrl: 'assets/images/projects/co-habit/groups.webp',
    videoUrl: 'assets/videos/co-habit/demo.mp4',
    techStack: ['Flutter', 'Riverpod', 'Firebase', 'Supabase', 'Firebase Notification'],
    isFeatured: true,
    screenshots: [
      'assets/images/projects/co-habit/groups.webp',
      'assets/images/projects/co-habit/habits.webp',
    ],
    tint: '#e9e2f7',
  },
  {
    id: 'zemekina',
    title: 'Zemekina',
    description:
      '1,000+ Downloads. Flutter marketplace for buying and selling cars in Ethiopia, built at Ethio Clicks and published on Google Play.',
    longDescription:
      'My Role:\nI built the Flutter app at Ethio Clicks and published it to Google Play.\n\nAbout the app:\nZemekina is an online platform for buying and selling cars in Ethiopia. Buyers browse listings, compare cars side by side and save favourites, and sellers register their cars through a guided form. The aim is to help buyers decide from data and help listed cars sell faster.',
    thumbnailUrl: 'assets/images/projects/zemekina/screen-2.webp',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.zemekina.zemekina_mobile_app',
    techStack: ['Flutter', 'Firebase', 'Google Maps'],
    isFeatured: true,
    tint: '#e2e6ea',
    metric: {
      value: '1,000+',
      label: 'downloads',
    },
    icon: 'assets/images/projects/zemekina/icon.webp',
    screenshots: [
      'assets/images/projects/zemekina/screen-2.webp',
      'assets/images/projects/zemekina/screen-4.webp',
    ],
  },
  {
    id: 'moogter',
    title: 'Moogter',
    longDescription:
      'My Role:\nI engineered the app in Flutter during my part-time role at BETE-SEMAY Creative Media and shipped it to the Google Play Store.\n\nAbout the app:\nMoogter is a social debate app. I built the core debate feeds, live comment threads and user engagement features, and integrated in-app payment and donation workflows to support creator monetization.',
    description:
      'Social debate app with live debate feeds and comment threads, plus in-app payments and donations for creator monetization.',
    techStack: ['Flutter'],
    isFeatured: false,
  },
  {
    id: 'z-market',
    title: 'Z-Market',
    longDescription:
      'My Role:\nI built the app in Flutter and Firebase during my part-time role at Zeraf Tech.\n\nAbout the app:\nZ-Market is a multi-vendor e-commerce mobile application for the UK market. It supports vendor catalog management and commission-based sales.',
    description:
      'Multi-vendor e-commerce app for the UK market with vendor catalog management and commission-based sales.',
    techStack: ['Flutter', 'Firebase'],
    isFeatured: false,
  },
];
