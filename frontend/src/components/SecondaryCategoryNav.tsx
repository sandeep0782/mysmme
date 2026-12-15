import Link from "next/link";

const categories = [
  { label: "All Sarees", href: "/sarees" },
  { label: "Silk", href: "/sarees?search=Silk" },
  { label: "Banarasi", href: "/sarees?search=Banarasi" },
  { label: "Cotton", href: "/sarees?search=Cotton" },
  { label: "Georgette", href: "/sarees?search=Georgette" },
  { label: "Designer", href: "/sarees?search=Designer" },
  { label: "Wedding", href: "/sarees?search=Wedding" },
  { label: "Brands", href: "/brands" },
  {
    label: "Under ₹999",
    href: "/sarees?maxPrice=999",
    highlight: true,
  },
  {
    label: "Deals",
    href: "/deals",
    highlight: true,
  },
];

export default function SecondaryCategoryNav() {
  return (
    <nav
      aria-label="Shop by category"
      className="w-full border-t border-gray-100 bg-white"
    >
      <div className="mx-auto max-w-[1600px] overflow-x-auto px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-max items-center gap-7 py-3 lg:gap-9">
          {categories.map((category) => (
            <Link
              key={category.label}
              href={category.href}
              className={`whitespace-nowrap text-[14px] font-medium tracking-normal transition-colors duration-200 hover:text-[#FF3F6C] ${
                category.highlight ? "text-red-600" : "text-gray-800"
              }`}
            >
              {category.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
