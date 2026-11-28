/** Top-level departments shown in the header, search scope and home page. */
export const DEPARTMENTS = [
  { slug: 'electronics', label: 'Electronics', group: 'phone' },
  { slug: 'fashion', label: 'Fashion', group: 'dress' },
  { slug: 'home-kitchen', label: 'Home & Kitchen', group: 'cookware' },
  { slug: 'beauty', label: 'Beauty', group: 'lips' },
  { slug: 'sports-fitness', label: 'Sports & Fitness', group: 'cricket' },
  { slug: 'books', label: 'Books', group: 'books' },
  { slug: 'kids', label: 'Kids & Toys', group: 'toys' },
  { slug: 'automotive', label: 'Automotive', group: 'bikegear' },
] as const;

/** Popular sub-categories for the department bar. */
export const QUICK_LINKS = [
  { label: 'Mobiles', href: '/products?category=smartphones' },
  { label: 'Laptops', href: '/products?category=laptops' },
  { label: 'Headphones', href: '/products?category=headphones-cat' },
  { label: "Men's Shirts", href: '/products?category=men-s-shirts-cat' },
  { label: "Women's Fashion", href: '/products?category=womens-fashion' },
  { label: 'Watches', href: '/products?category=watches-cat' },
  { label: 'Home & Kitchen', href: '/products?category=home-kitchen' },
  { label: 'Beauty', href: '/products?category=beauty' },
  { label: 'Sports', href: '/products?category=sports-fitness' },
  { label: 'Books', href: '/products?category=books' },
  { label: 'Toys', href: '/products?category=toys-cat' },
];
