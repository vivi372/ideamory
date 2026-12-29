/**
 * FSD `features/auth-drawer` Public API Barrel Export
 */
export { SidebarDrawer } from "./ui/sidebar-drawer";
export { SocialLinkModal } from "./ui/social-link-modal";
export { SocialLinkOverlay } from "./ui/social-link-overlay";
export { LegalWebviewModal } from "./ui/legal-webview-modal";
export { AccountSection } from "./ui/account-section";
export { useGuestBootstrap } from "./hooks/use-guest-bootstrap";
export { useAuthDrawer } from "./hooks/use-auth-drawer";
export {
  useDrawerSwipe,
  type UseDrawerSwipeOptions,
  type UseDrawerSwipeResult,
} from "./hooks/use-drawer-swipe";
export {
  getAccountStatusLabel,
  useAuthStore,
  type LegalDocumentType,
  type SocialProvider,
} from "./model/auth-store";
export * from "./api/mock-auth.api";
export * from "./ui/auth-link-sheet";
export * from "./ui/guest-reset-modal";
export * from "./ui/legal-overlay-view";
export * from "./hooks/use-mock-drawer-swipe";

