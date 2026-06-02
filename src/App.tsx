import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Navbar from "./components/Navbar";
import CartDrawer from "./components/CartDrawer";
import QuickViewModal from "./components/QuickViewModal";
import Footer from "./components/Footer";
import ScrollToTopButton from "./components/ScrollToTopButton";
import WhatsAppButton from "./components/WhatsAppButton";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";

// Pages
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import WishlistPage from "./pages/WishlistPage";
import OrdersPage from "./pages/OrdersPage";
import NotFoundPage from "./pages/NotFoundPage";
import TrackOrderPage from "./pages/TrackOrderPage";
import CustomerProfilePage from "./pages/CustomerProfilePage";
import MaintenancePage from "./pages/MaintenancePage";
import SearchPage from "./pages/SearchPage";
import FlashSalePage from "./pages/FlashSalePage";

// Secure Admin Route wrapper interceptor
function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { adminToken } = useApp();
  const location = useLocation();

  if (!adminToken) {
    // Redirect to login but keep state of previous route destination for redirected recall
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}

// Dynamic Primary Accent Styling Injector
function DynamicPrimaryStyle() {
  const { storeSettings } = useApp();
  const clr = storeSettings?.accentColor || "#E2136E";
  
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      :root {
        --color-brand: ${clr};
      }
      /* Override all text-[#E2136E] */
      .text-\\[\\#E2136E\\] {
        color: ${clr} !important;
      }
      /* Force hover classes to win over active text color */
      .hover\\:text-white:hover {
        color: #fff !important;
      }
      .hover\\:text-slate-100:hover {
        color: rgb(241, 245, 249) !important;
      }
      .hover\\:text-slate-200:hover {
        color: rgb(226, 232, 240) !important;
      }
      .hover\\:text-slate-350:hover {
        color: rgb(203, 213, 225) !important;
      }
      /* Override hover text-[#E2136E] */
      .hover\\:text-\\[\\#E2136E\\]:hover {
        color: ${clr} !important;
      }
      /* Override all border-[#E2136E] */
      .border-\\[\\#E2136E\\] {
        border-color: ${clr} !important;
      }
      /* Override hover border-[#E2136E] */
      .hover\\:border-\\[\\#E2136E\\]:hover {
        border-color: ${clr} !important;
      }
      /* Override all bg-[#E2136E] */
      .bg-\\[\\#E2136E\\] {
        background-color: ${clr} !important;
      }
      /* Override hover bg-[#E2136E] */
      .hover\\:bg-\\[\\#E2136E\\]:hover {
        background-color: ${clr} !important;
      }
      /* Override background-opacity styles */
      .bg-\\[\\#E2136E\\]\\/10 {
        background-color: ${clr}1a !important;
      }
      .bg-\\[\\#E2136E\\]\\/5 {
        background-color: ${clr}0d !important;
      }
      /* Override gradients */
      .from-\\[\\#E2136E\\] {
        --tw-gradient-from: ${clr} var(--tw-gradient-from-position) !important;
        --tw-gradient-to: transparent var(--tw-gradient-to-position) !important;
        --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important;
      }
      .to-\\[\\#E2136E\\] {
        --tw-gradient-to: ${clr} var(--tw-gradient-to-position) !important;
      }
      .accent-\\[\\#E2136E\\] {
        accent-color: ${clr} !important;
      }
      .divide-\\[\\#E2136E\\] > :not([hidden]) ~ :not([hidden]) {
        border-color: ${clr} !important;
      }
      .focus\\:ring-\\[\\#E2136E\\]:focus {
        --tw-ring-color: ${clr} !important;
      }
      .focus\\:ring-\\[\\#E2136E\\]\\/50:focus {
        --tw-ring-color: ${clr}80 !important;
      }
      .shadow-\\[\\#E2136E\\]\\/15 {
        --tw-shadow-color: ${clr}26 !important;
      }
      .shadow-\\[\\#E2136E\\]\\/5 {
        --tw-shadow-color: ${clr}0d !important;
      }
      .border-\\[\\#E2136E\\]\\/15 {
        border-color: ${clr}26 !important;
      }
      .border-\\[\\#E2136E\\]\\/20 {
        border-color: ${clr}33 !important;
      }
      .border-\\[\\#E2136E\\]\\/40 {
        border-color: ${clr}66 !important;
      }
    `}} />
  );
}

// Inner application wrapper that handles theme classes and core components layout
function AppWrapper() {
  const { theme, maintenanceMode, adminToken, toasts } = useApp();
  const location = useLocation();
  const [routeChanging, setRouteChanging] = React.useState(false);

  // Route loading transitions & Scroll Restoration helper
  React.useEffect(() => {
    setRouteChanging(true);
    const t = setTimeout(() => {
      setRouteChanging(false);
    }, 400);

    window.scrollTo({ top: 0, behavior: "instant" });
    return () => clearTimeout(t);
  }, [location.pathname]);

  // If maintenance mode is locked and requester has no administrator token, render locked gate
  if (maintenanceMode && !adminToken) {
    return <MaintenancePage />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 flex flex-col ${theme === "dark" ? "dark bg-[#050505] text-[#F5F5F5]" : "bg-slate-50 text-[#0c101b]"}`}>
      <DynamicPrimaryStyle />
      
      {/* Sleek Route Change Loading Strip */}
      {routeChanging && (
        <div className="fixed top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#E2136E] via-[#8C3494] to-[#E2136E] animate-pulse z-[99999]" style={{ width: "100%" }} />
      )}
      
      {/* Dynamic ambient glass backdrop helper with pink/purple accent */}
      <div className="fixed inset-0 pointer-events-none bg-radial from-[#E2136E]/4 to-transparent dark:from-[#E2136E]/3 dark:to-transparent opacity-70 z-0" />
      
      {/* 1. Header Navigation */}
      <Navbar />

      {/* 2. Main content views */}
      <main className="flex-grow relative z-10 pt-[112px] sm:pt-[124px] md:pt-24 pb-12">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:categoryName" element={<CategoryPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
          <Route path="/profile" element={<CustomerProfilePage />} />
          
          <Route 
            path="/admin" 
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            } 
          />
          
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/flash-sale" element={<FlashSalePage />} />
          <Route path="/not-found" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/not-found" replace />} />
        </Routes>
      </main>

      {/* 3. Global Cart Drawer slide-out */}
      <CartDrawer />

      {/* 4. Instant Quick Preview Detail modal */}
      <QuickViewModal />

      {/* 5. Footer and copyright details */}
      <Footer />

      {/* WhatsApp chat button positioned above the back to top pill */}
      <WhatsAppButton />

      {/* 6. Back to Top Arrow floating trigger */}
      <ScrollToTopButton />

      {/* STACKED GLOBAL TOAST PORTS */}
      <div className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3 max-w-sm w-full pointer-events-none select-none">
        <AnimatePresence>
          {toasts && toasts.map((toast) => {
            let colors = "bg-white border-slate-100 text-slate-800 dark:bg-slate-900 dark:border-slate-800 dark:text-white shadow-xl";
            let IconComp = Info;
            let iconColor = "text-sky-505";

            if (toast.type === "success") {
              colors = "bg-[#E2136E]/5 border-[#E2136E]/20 text-[#E2136E] dark:bg-slate-900 dark:border-[#E2136E]/30 shadow-lg shadow-[#E2136E]/5";
              IconComp = CheckCircle2;
              iconColor = "text-[#E2136E]";
            } else if (toast.type === "warning") {
              colors = "bg-amber-500/5 border-amber-500/20 text-amber-600 dark:bg-slate-900 dark:border-amber-500/30 dark:text-amber-400 shadow-md";
              IconComp = AlertTriangle;
              iconColor = "text-amber-500";
            } else if (toast.type === "error") {
              colors = "bg-rose-500/5 border-rose-500/20 text-rose-600 dark:bg-slate-900 dark:border-rose-500/30 dark:text-rose-400 shadow-md";
              IconComp = XCircle;
              iconColor = "text-rose-500";
            }

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                className={`p-4 rounded-2xl border flex items-start gap-3 pointer-events-auto backdrop-blur-md ${colors}`}
                style={{ contentVisibility: "auto" }}
              >
                <IconComp className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
                <div className="text-[11px] font-bold tracking-wide flex-grow uppercase font-sans">
                  {toast.message}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

    </div>
  );
}

// Core App entry point
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppWrapper />
      </AppProvider>
    </BrowserRouter>
  );
}
