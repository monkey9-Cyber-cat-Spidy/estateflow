import CompareBar from "@/components/CompareBar";
import { Toaster } from "@/components/ui/sonner";
import { CompareProvider } from "@/context/CompareContext";
import { useActor } from "@/hooks/useActor";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import ConsoleLayout from "./layouts/ConsoleLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import PublicLayout from "./layouts/PublicLayout";

import AboutPage from "./pages/public/AboutPage";
import AffordPage from "./pages/public/AffordPage";
import AgentApplyPage from "./pages/public/AgentApplyPage";
import AgentProfilePage from "./pages/public/AgentProfilePage";
import AgentsPage from "./pages/public/AgentsPage";
import BlogPage from "./pages/public/BlogPage";
import CareersPage from "./pages/public/CareersPage";
import ComparePage from "./pages/public/ComparePage";
import ExplorePage from "./pages/public/ExplorePage";
// Public Pages
import HomePage from "./pages/public/HomePage";
import PressPage from "./pages/public/PressPage";
import PropertyDetailsPage from "./pages/public/PropertyDetailsPage";
import QualifyPage from "./pages/public/QualifyPage";
import SellPage from "./pages/public/SellPage";
import SignInPage from "./pages/public/SignInPage";
import SignUpPage from "./pages/public/SignUpPage";
import AffordabilityCalculatorPage from "./pages/tools/AffordabilityCalculatorPage";
import FinancialToolsHubPage from "./pages/tools/FinancialToolsHubPage";
import MortgageQualificationPage from "./pages/tools/MortgageQualificationPage";

import FavoritesPage from "./pages/user/FavoritesPage";
import MessagesPage from "./pages/user/MessagesPage";
import ProfilePage from "./pages/user/ProfilePage";
import SavedSearchesPage from "./pages/user/SavedSearchesPage";
import SettingsPage from "./pages/user/SettingsPage";
// User Pages
import UserDashboardPage from "./pages/user/UserDashboardPage";

// Agent Pages
import AgentDashboardPage from "./pages/agent/AgentDashboardPage";
import AgentListingsPage from "./pages/agent/AgentListingsPage";
import AgentOffersPage from "./pages/agent/AgentOffersPage";
import AgentShowingsPage from "./pages/agent/AgentShowingsPage";
import CMAToolPage from "./pages/agent/CMAToolPage";
import CreateListingPage from "./pages/agent/CreateListingPage";
import EditListingPage from "./pages/agent/EditListingPage";
import InquiriesPage from "./pages/agent/InquiriesPage";

import DevRoleSwitcher from "@/components/dev/DevRoleSwitcher";
import {
  DevAuthProvider,
  IS_DEV_MODE,
  useDevAuth,
} from "@/context/DevAuthContext";
import AdminGuard from "./components/guards/AdminGuard";
// Admin Pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminListingsPage from "./pages/admin/AdminListingsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AgentApplicationPage from "./pages/user/AgentApplicationPage";

// Root
// AgentGuard component: checks if caller has agent or admin role before rendering agent routes
function AgentGuard() {
  const { actor, isFetching } = useActor();
  const { isDevMode, devRole } = useDevAuth();
  const [checking, setChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    // Dev-only bypass (same gate as DevRoleSwitcher; IS_DEV_MODE is a build
    // constant, so this branch is dead-code-eliminated in production).
    if (
      IS_DEV_MODE &&
      isDevMode &&
      (devRole === "agent" || devRole === "admin")
    ) {
      setHasAccess(true);
      setChecking(false);
      return;
    }
    if (isFetching) return;
    if (!actor) {
      setChecking(false);
      setHasAccess(false);
      return;
    }
    actor
      .getCallerUserProfile()
      .then((profile) => {
        if (!profile) {
          setHasAccess(false);
          setChecking(false);
          return;
        }
        const roleStr =
          typeof profile.role === "string"
            ? profile.role
            : Object.keys(profile.role as Record<string, null>)[0];
        setHasAccess(roleStr === "agent" || roleStr === "admin");
        setChecking(false);
      })
      .catch(() => {
        setHasAccess(false);
        setChecking(false);
      });
  }, [actor, isFetching, isDevMode, devRole]);

  if (checking || isFetching) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    throw redirect({ to: "/" });
  }

  return <Outlet />;
}

const rootRoute = createRootRoute({
  component: () => (
    <CompareProvider>
      <Outlet />
      <CompareBar />
      <Toaster richColors />
    </CompareProvider>
  ),
});

// Public Layout Route
const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "public-layout",
  component: PublicLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/",
  component: HomePage,
});
const exploreRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/listings",
  component: ExplorePage,
  validateSearch: (search: Record<string, unknown>): { type?: string } => ({
    type: (search.type as string) ?? undefined,
  }),
});
const propertyDetailsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/listings/$id",
  component: PropertyDetailsPage,
});
const signInRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/sign-in",
  component: SignInPage,
});
const signUpRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/sign-up",
  component: SignUpPage,
});
const createListingRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/listings/create",
  component: CreateListingPage,
});
const editListingRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/listings/edit/$id",
  component: EditListingPage,
});
const agentsRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/agents",
  component: AgentsPage,
});
const agentProfileRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/agents/$id",
  component: AgentProfilePage,
});
const compareRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/compare",
  component: ComparePage,
});
const qualifyRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/qualify",
  component: QualifyPage,
});

const affordRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/afford",
  component: AffordPage,
});
const toolsAffordabilityRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/tools/affordability",
  component: AffordabilityCalculatorPage,
});
const toolsQualifyRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/tools/qualify",
  component: MortgageQualificationPage,
});
const toolsHubRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/tools",
  component: FinancialToolsHubPage,
});
const sellRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/sell",
  component: SellPage,
});
const agentApplyRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/agent-apply",
  component: AgentApplyPage,
});
const aboutRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/about",
  component: AboutPage,
});
const careersRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/careers",
  component: CareersPage,
});
const pressRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/press",
  component: PressPage,
});
const blogRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: "/blog",
  component: BlogPage,
});

// Dashboard Layout Route
const dashboardLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "dashboard-layout",
  component: DashboardLayout,
});

// User Routes
const dashboardRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/dashboard",
  component: UserDashboardPage,
});
const favoritesRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/favorites",
  component: FavoritesPage,
});
const savedSearchesRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/saved-searches",
  component: SavedSearchesPage,
});
const messagesRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/messages",
  component: MessagesPage,
});
const profileRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/profile",
  component: ProfilePage,
});
const settingsRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/settings",
  component: SettingsPage,
});

// Agent Guard Route (role check OUTSIDE the console shell so non-agents are
// redirected without ever seeing the rail). Phase D: agent routes render in
// ConsoleLayout (the board's rail shell), not DashboardLayout.
const agentGuardRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "agent-guard",
  component: AgentGuard,
});

const consoleLayoutRoute = createRoute({
  getParentRoute: () => agentGuardRoute,
  id: "console-layout",
  component: ConsoleLayout,
});

// Agent Routes (children of consoleLayoutRoute)
const agentDashboardRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent",
  component: AgentDashboardPage,
});
const agentListingsRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/listings",
  component: AgentListingsPage,
});
const agentOffersRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/offers",
  component: AgentOffersPage,
});
const agentShowingsRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/showings",
  component: AgentShowingsPage,
});
const inquiriesRoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/inquiries",
  component: InquiriesPage,
});
const agentCMARoute = createRoute({
  getParentRoute: () => consoleLayoutRoute,
  path: "/agent/cma",
  component: CMAToolPage,
});
const agentApplyDashboardRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  path: "/agent-apply-dashboard",
  component: AgentApplicationPage,
});

// Admin Guard Route (wraps all admin routes with role check)
const adminGuardRoute = createRoute({
  getParentRoute: () => dashboardLayoutRoute,
  id: "admin-guard",
  component: AdminGuard,
});

// Admin Routes (children of adminGuardRoute)
const adminDashboardRoute = createRoute({
  getParentRoute: () => adminGuardRoute,
  path: "/admin",
  component: AdminDashboardPage,
});
const adminListingsRoute = createRoute({
  getParentRoute: () => adminGuardRoute,
  path: "/admin/listings",
  component: AdminListingsPage,
});
const adminUsersRoute = createRoute({
  getParentRoute: () => adminGuardRoute,
  path: "/admin/users",
  component: AdminUsersPage,
});

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([
    homeRoute,
    exploreRoute,
    propertyDetailsRoute,
    signInRoute,
    signUpRoute,
    agentsRoute,
    agentProfileRoute,
    compareRoute,
    qualifyRoute,
    affordRoute,
    toolsHubRoute,
    sellRoute,
    agentApplyRoute,
    aboutRoute,
    careersRoute,
    pressRoute,
    blogRoute,
  ]),
  dashboardLayoutRoute.addChildren([
    dashboardRoute,
    favoritesRoute,
    savedSearchesRoute,
    messagesRoute,
    profileRoute,
    settingsRoute,
    toolsAffordabilityRoute,
    toolsQualifyRoute,
    agentApplyDashboardRoute,
    adminGuardRoute.addChildren([
      adminDashboardRoute,
      adminListingsRoute,
      adminUsersRoute,
    ]),
  ]),
  agentGuardRoute.addChildren([
    consoleLayoutRoute.addChildren([
      agentDashboardRoute,
      agentListingsRoute,
      createListingRoute,
      editListingRoute,
      agentOffersRoute,
      agentShowingsRoute,
      inquiriesRoute,
      agentCMARoute,
    ]),
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <DevAuthProvider>
      <DevRoleSwitcher />
      <RouterProvider router={router} />
    </DevAuthProvider>
  );
}
