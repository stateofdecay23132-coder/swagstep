import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/archivo";
import "@fontsource-variable/inter";
import "./styles/index.css";
import App from "./App";
import { LanguageProvider } from "./i18n";
import { UIProvider } from "./store/ui";
import { CartProvider } from "./store/cart";
import { WishlistProvider } from "./store/wishlist";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <UIProvider>
          <CartProvider>
            <WishlistProvider>
              <App />
            </WishlistProvider>
          </CartProvider>
        </UIProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);
