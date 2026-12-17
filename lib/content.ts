export type Media = {
  type: 'video' | 'image'
  src: string
  poster?: string
  alt: string
}

export type Project = {
  slug: string
  name: string
  tagline: string
  month: string
  year: string
  keywords: string[]
  skills: string[]
  description: string
  stat: { value: string; label: string }
  hero: Media
  secondary?: Media
  phone?: Media
  cover: string
  coverAlt: string
  detail: string
  detailAlt: string
}

export const projects: Project[] = [
  {
    slug: 'restaverse-orm',
    name: 'Restaverse ORM',
    tagline: 'Review intelligence for multi-outlet restaurants',
    month: 'December',
    year: '2026',
    keywords: ['Reviews', 'Analytics', 'Reputation'],
    skills: ['Next.js', 'TypeScript', 'Tailwind'],
    description:
      'Restaverse ORM unifies 10,500+ customer reviews across Google, Swiggy and Zomato into one live operations workspace. Teams track item-level ratings, spot mealtime dips and resolve pending feedback in seconds.',
    stat: {
      value: '10.5K',
      label: 'reviews unified across Google, Zomato & Swiggy',
    },
    hero: {
      type: 'video',
      src: '/videos/orm-dashboard.mp4',
      poster: '/work/orm-dashboard-poster.webp',
      alt: 'Restaverse ORM review analytics dashboard filtering item-wise ratings and mealtime trends across dining and delivery.',
    },
    secondary: {
      type: 'image',
      src: '/work/orm-web.webp',
      alt: 'Restaverse ORM live reviews inbox showing rating breakdown, reply rate and individual guest feedback.',
    },
    phone: {
      type: 'image',
      src: '/work/orm-mobile.webp',
      alt: 'Restaverse ORM mobile app displaying overall customer sentiment and subzone ratings on an iPhone.',
    },
    cover: '/work/orm-dashboard-poster.webp',
    coverAlt: 'Restaverse ORM review analytics workspace with item-level ratings and mealtime breakdown.',
    detail: '/work/orm-mobile.webp',
    detailAlt: 'Restaverse ORM mobile sentiment dashboard shown on an iPhone.',
  },
  {
    slug: 'reserve',
    name: 'Reserve',
    tagline: 'Table management that conducts the floor',
    month: 'December',
    year: '2026',
    keywords: ['Reservations', 'Floor', 'Waitlist'],
    skills: ['Product Design', 'Next.js', 'Mobile UI'],
    description:
      'Reserve replaces fragmented spreadsheets with a live floor timeline built for high-volume dining rooms. Hosts manage Zomato, Swiggy, EazyDiner and walk-in bookings across desktop and mobile without missing a cover.',
    stat: {
      value: 'Live',
      label: 'floor timeline for every service',
    },
    hero: {
      type: 'video',
      src: '/videos/reserve-dashboard.mp4',
      poster: '/work/reserve-dashboard-poster.webp',
      alt: "Reserve operations timeline tracking today's guest reservations, covers, floor assignments and booking sources.",
    },
    secondary: {
      type: 'video',
      src: '/videos/reserve-site.mp4',
      poster: '/work/reserve-site-poster.webp',
      alt: 'Reserve product landing page titled "Stop Managing Tables. Start Conducting the Floor." with an interactive mobile hand preview.',
    },
    phone: {
      type: 'image',
      src: '/work/reserve-phone.webp',
      alt: 'Reserve mobile app showing lunch service reservations, table chips and one-tap seating controls.',
    },
    cover: '/work/reserve-dashboard-poster.webp',
    coverAlt: 'Reserve live floor operations timeline showing guest covers, shifts and seating status.',
    detail: '/work/reserve-phone.webp',
    detailAlt: 'Reserve mobile floor app shown on an iPhone.',
  },
  {
    slug: 'rewards',
    name: 'Rewards',
    tagline: 'Revenue and loyalty at a glance, across every store',
    month: 'December',
    year: '2026',
    keywords: ['Revenue', 'Loyalty', 'Stores'],
    skills: ['Mobile UI', 'Data Viz', 'React Native'],
    description:
      'Rewards gives multi-store hospitality owners an instant pulse on revenue growth and store-by-store performance from their pocket. Crisp area charts and live period comparisons turn daily sales into clear decisions.',
    stat: {
      value: '₹1.38L',
      label: 'revenue tracked in the past month',
    },
    hero: {
      type: 'image',
      src: '/work/rewards.webp',
      alt: 'Rewards mobile app displaying total revenue of ₹1,38,248.58, 16.2% monthly growth chart and store breakdown.',
    },
    cover: '/work/rewards.webp',
    coverAlt: 'Rewards mobile revenue and store analytics app shown on an iPhone.',
    detail: '/work/rewards.webp',
    detailAlt: 'Rewards mobile app displaying revenue chart and store breakdown.',
  },
]

export const services = [
  {
    title: 'Web Development',
    body: 'Modern, performant and scalable websites built with the latest tech. Responsive, fast and beautiful.',
    tags: ['Next.js', 'React', 'WebGL'],
    image: '/services/web-development.webp',
  },
  {
    title: 'UI/UX Design',
    body: 'Intuitive, user-centred interfaces and experiences. From wireframes to pixel-perfect design.',
    tags: ['Research', 'Wireframes', 'Systems'],
    image: '/services/uiux.webp',
  },
  {
    title: 'Branding',
    body: 'Logo, colour and identity systems that make your brand stand out and connect with your audience.',
    tags: ['Identity', 'Logo', 'Colour'],
    image: '/services/branding.webp',
  },
  {
    title: 'Consulting',
    body: "Expert advice on web, design and product strategy. Let's solve your toughest digital challenges together.",
    tags: ['Strategy', 'Product', 'Audit'],
    image: '/services/consult.webp',
  },
]

export const contact = {
  email: 'shrey.work.dev@gmail.com',
  phone: '+91 77159 85650',
  phoneHref: 'tel:+917715985650',
  socials: [
    { name: 'Instagram', href: 'https://www.instagram.com/neezdutz/' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/shreychandpa/' },
    { name: 'GitHub', href: 'https://www.github.com/shreykc1' },
    { name: 'Bento', href: 'https://bento.me/shreykc' },
  ],
  resume: '/pdf/resume.pdf',
}
