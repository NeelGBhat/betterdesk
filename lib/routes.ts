// Every page a person can visit, once. The menus, the footer, the site map people read and the one search engines read all come from here.
export const GROUPS = ["Products", "Learn", "Industries", "Company"] as const;
export type Group = (typeof GROUPS)[number];
type Entry = { path: string; name: string; group: Group; /** One plain line, for the site map and the menus. */ about: string };

export const ROUTES = [
  { path: "/", name: "Home", group: "Company", about: "What BetterDesk does, and an order you can check yourself." },
  { path: "/products", name: "Products", group: "Products", about: "The four jobs, and a way to choose." },
  { path: "/products/quotes", name: "Quotes", group: "Products", about: "Draft replies to customers who ask for a price." },
  { path: "/products/orders", name: "Orders", group: "Products", about: "Check an emailed order instead of typing it." },
  { path: "/products/bills", name: "Bills", group: "Products", about: "Compare a supplier’s bill with what arrived." },
  { path: "/products/collections", name: "Collections", group: "Products", about: "See what a customer still owes before you remind them." },
  { path: "/complete-package", name: "The complete package", group: "Products", about: "All four jobs, set up one at a time." },
  { path: "/workflows", name: "Workflows", group: "Learn", about: "Follow one order from the first price to the payment." },
  { path: "/demo", name: "Demo", group: "Learn", about: "Check a quote, an order, a bill or a payment yourself." },
  { path: "/how-it-works", name: "How it works", group: "Learn", about: "From the first call to the day you switch." },
  { path: "/pricing", name: "Pricing", group: "Learn", about: "What order entry costs, and how we price the other jobs." },
  { path: "/savings", name: "Savings", group: "Learn", about: "Estimate the time with your own numbers." },
  { path: "/industries", name: "Industries", group: "Industries", about: "Examples from four trades." },
  { path: "/industries/packaging", name: "Packaging", group: "Industries", about: "When customers count boxes and you sell bundles." },
  { path: "/industries/cleaning-supplies", name: "Cleaning supplies", group: "Industries", about: "When a changed order could be entered twice." },
  { path: "/industries/electrical-supplies", name: "Electrical supplies", group: "Industries", about: "When two short reels can’t replace a long one." },
  { path: "/industries/wholesale-nurseries", name: "Wholesale nurseries", group: "Industries", about: "When a plant comes in more than one size." },
  { path: "/compare", name: "Compare", group: "Learn", about: "When the tools you already have are enough." },
  { path: "/security", name: "Security", group: "Learn", about: "Who checks the work, and what happens to your data." },
  { path: "/about", name: "About", group: "Company", about: "Who runs BetterDesk, and where." },
  { path: "/contact", name: "Contact", group: "Company", about: "Call or write to us." },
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
  { name: "Products", links: ["/products/quotes", "/products/orders", "/products/bills", "/products/collections", "/complete-package"] },
  { name: "Learn", links: ["/how-it-works", "/pricing", "/demo", "/workflows", "/savings", "/compare", "/security"] },
  { name: "Industries", links: ["/industries/packaging", "/industries/cleaning-supplies", "/industries/electrical-supplies", "/industries/wholesale-nurseries"] },
  { name: "Company", links: ["/about", "/contact", "/sitemap", "/privacy", "/terms"] },
] as const satisfies readonly { name: Group; links: readonly RoutePath[] }[];
