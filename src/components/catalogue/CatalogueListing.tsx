import Navbar from "@/components/Navbar";
import DecorativeOrbs from "@/components/layout/DecorativeOrbs";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import SectionHeader from "@/components/layout/SectionHeader";
import CatalogueClient from "@/components/catalogue/CatalogueClient";
import { getAllProducts } from "@/lib/products";
import {
  BASE_URL,
  PER_PAGE,
  getCategoryCopy,
  getCategoryLinks,
  getCategoryProducts,
  productUrl,
  type CategoryLink,
} from "@/lib/catalogue";

interface CatalogueListingProps {
  category?: CategoryLink;
  page: number;
}

// The catalogue page and every category page (and their page 2, 3 ...) share this layout.
export default function CatalogueListing({ category, page }: CatalogueListingProps) {
  const products = category ? getCategoryProducts(category.jewelleryType) : getAllProducts();
  const basePath = category ? `/catalogue/${category.slug}` : "/catalogue";
  const copy = category ? getCategoryCopy(category) : null;
  const onPage = products.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Catalogue", item: `${BASE_URL}/catalogue` },
        ...(category
          ? [{ "@type": "ListItem", position: 3, name: category.name, item: `${BASE_URL}${basePath}` }]
          : []),
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: onPage.map((p, i) => ({
        "@type": "ListItem",
        position: (page - 1) * PER_PAGE + i + 1,
        name: p.name,
        url: productUrl(p),
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Navbar />
      <DecorativeOrbs />
      <main className="min-h-screen pb-20 md:pb-0">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <SectionHeader
            as="h1"
            eyebrow="Rupmilan Jewellers"
            title={copy ? copy.heading[0] : "Our"}
            accentWord={copy ? copy.heading[1] : "Collection"}
            subtitle={copy ? copy.intro : "Discover handcrafted gold, silver & diamond jewellery for every occasion"}
          />
          <div className="mt-8">
            <CatalogueClient
              initialProducts={products}
              categorySlug={category?.slug}
              categoryType={category?.jewelleryType}
              categoryLinks={getCategoryLinks()}
              totalCount={getAllProducts().length}
              basePath={basePath}
              page={page}
            />
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileBottomNav />
    </>
  );
}
