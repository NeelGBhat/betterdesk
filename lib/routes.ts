// Every page a person can visit, once. The menus, the footer, the site map people read and the one search engines read all come from here.
export const GROUPS = ["What we do", "Try it", "Industries", "Working with us", "Company"] as const;
export type Group = (typeof GROUPS)[number];
type Entry = { path: string; name: string; group: Group; /** One plain line, for the site map and the menus. */ about: string };

export const ROUTES = [
  { path: "/", name: "Home", group: "Company", about: "Eight boxes yesterday, ten today. See what BetterDesk asks before the truck leaves." },
  { path: "/products", name: "Products", group: "What we do", about: "The four jobs side by side, and a way to choose." },
  { path: "/products/quotes", name: "Quotes", group: "What we do", about: "See who’s answering a price request, and check the draft." },
  { path: "/products/orders", name: "Orders", group: "What we do", about: "Check an emailed order instead of typing it." },
  { path: "/products/bills", name: "Bills", group: "What we do", about: "Compare a supplier’s bill with what arrived." },
  { path: "/products/collections", name: "Collections", group: "What we do", about: "Check the payment before you send a reminder." },
  { path: "/complete-package", name: "The complete package", group: "What we do", about: "All four jobs, set up one at a time." },
  { path: "/workflows", name: "Workflows", group: "Try it", about: "Follow 300 boxes from the first price to the payment." },
  { path: "/demo", name: "Demo", group: "Try it", about: "Pick a problem and make the decision yourself." },
  { path: "/how-it-works", name: "How it works", group: "Working with us", about: "From the first call to the week you compare." },
  { path: "/pricing", name: "Pricing", group: "Working with us", about: "What order entry costs, and how the other jobs are quoted." },
  { path: "/savings", name: "Savings", group: "Try it", about: "Put in your own numbers, one job or all four." },
  { path: "/industries", name: "Industries", group: "Industries", about: "How the questions change with what you sell." },
  { path: "/industries/packaging", name: "Packaging", group: "Industries", about: "They ask for boxes. You ship bundles." },
  { path: "/industries/cleaning-supplies", name: "Cleaning supplies", group: "Industries", about: "Boxes, cases and an order that changed overnight." },
  { path: "/industries/electrical-supplies", name: "Electrical supplies", group: "Industries", about: "When two short reels can’t replace a long one." },
  { path: "/industries/wholesale-nurseries", name: "Wholesale nurseries", group: "Industries", about: "Plant names, pot sizes and one big maple." },
  { path: "/compare", name: "Compare", group: "Working with us", about: "When the tools you already have will do." },
  { path: "/security", name: "Security", group: "Working with us", about: "Who checks the work, and what happens to your data." },
  { path: "/about", name: "About", group: "Company", about: "Who runs BetterDesk and where." },
  { path: "/contact", name: "Contact", group: "Working with us", about: "Fifteen minutes on the part someone does by hand." },
  { path: "/privacy", name: "Privacy", group: "Company", about: "What this website collects." },
  { path: "/terms", name: "Terms", group: "Company", about: "The terms for using this website." },
  { path: "/sitemap", name: "Site map", group: "Company", about: "This page." },
] as const satisfies readonly Entry[];

export type RoutePath = (typeof ROUTES)[number]["path"];
export const PUBLIC_ROUTES: readonly RoutePath[] = ROUTES.map((r) => r.path);
export const routeNamed = (path: RoutePath): Entry => ROUTES.find((r) => r.path === path)!;

export const PRODUCT_NAV = ["/products/quotes", "/products/orders", "/products/bills", "/products/collections", "/products", "/complete-package"] as const satisfies readonly RoutePath[];
export const INDUSTRY_NAV = ["/industries/packaging", "/industries/cleaning-supplies", "/industries/electrical-supplies", "/industries/wholesale-nurseries", "/industries"] as const satisfies readonly RoutePath[];
export const NAV = ["/how-it-works", "/pricing", "/demo"] as const satisfies readonly RoutePath[];

export const FOOTER = [
  { name: "What we do", links: ["/products/quotes", "/products/orders", "/products/bills", "/products/collections", "/complete-package"] },
  { name: "Try it", links: ["/demo", "/workflows", "/savings"] },
  { name: "Industries", links: ["/industries/packaging", "/industries/cleaning-supplies", "/industries/electrical-supplies", "/industries/wholesale-nurseries"] },
  { name: "Working with us", links: ["/how-it-works", "/pricing", "/compare", "/security", "/contact"] },
  { name: "Company", links: ["/about", "/sitemap", "/privacy", "/terms"] },
] as const satisfies readonly { name: Group; links: readonly RoutePath[] }[];
