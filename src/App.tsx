import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { SearchModal } from "./components/SearchModal";
import { MobileMenu } from "./components/MobileMenu";
import { Toasts } from "./components/ui";
import { Home } from "./pages/Home";
import { Shop } from "./pages/Shop";
import { Product } from "./pages/Product";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Success } from "./pages/Success";
import { Wishlist } from "./pages/Wishlist";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { Shipping } from "./pages/Shipping";
import { Returns } from "./pages/Returns";
import { FAQ } from "./pages/FAQ";
import { SizeGuide } from "./pages/SizeGuide";
import { Terms } from "./pages/Terms";
import { NotFound } from "./pages/NotFound";
import { useLang } from "./i18n";
import { usePageMeta } from "./lib/seo";
import { bySlug } from "./data/products";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const { m, p, lang } = useLang();
  const { pathname } = useLocation();

  const product = pathname.startsWith("/product/") ? bySlug(pathname.replace("/product/", "")) : undefined;
  const title = product
    ? `${product.name} — ${product.line} | SWAGSTEP`
    : pathname === "/"
      ? m.meta.title
      : pathname.startsWith("/shop")
        ? `${m.shop.title} | SWAGSTEP`
        : pathname.startsWith("/about")
          ? `${m.nav.about} | SWAGSTEP`
          : pathname.startsWith("/contact")
            ? (lang === "ru" ? "Контакты | SWAGSTEP" : "Contact | SWAGSTEP")
            : pathname.startsWith("/shipping")
              ? (lang === "ru" ? "Доставка | SWAGSTEP" : "Shipping | SWAGSTEP")
              : pathname.startsWith("/returns")
                ? (lang === "ru" ? "Возврат | SWAGSTEP" : "Returns | SWAGSTEP")
                : pathname.startsWith("/faq")
                  ? (lang === "ru" ? "FAQ | SWAGSTEP" : "FAQ | SWAGSTEP")
                  : pathname.startsWith("/size-guide")
                    ? (lang === "ru" ? "Размерная сетка | SWAGSTEP" : "Size Guide | SWAGSTEP")
                    : pathname.startsWith("/terms")
                      ? (lang === "ru" ? "Условия | SWAGSTEP" : "Terms | SWAGSTEP")
                      : pathname.startsWith("/cart")
                        ? `${m.cart.title} | SWAGSTEP`
                        : pathname.startsWith("/checkout")
                          ? `${m.checkout.title} | SWAGSTEP`
                          : pathname.startsWith("/wishlist")
                            ? `${m.wishlist.title} | SWAGSTEP`
                            : m.meta.title;

  usePageMeta(title, product ? p(product.desc) : m.meta.description);

  return (
    <div className="grain flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        {m.nav.shop}
      </a>
      <ScrollToTop />
      <Header />
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Success />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/size-guide" element={<SizeGuide />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
      <MobileMenu />
      <Toasts />
    </div>
  );
}
