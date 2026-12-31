import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/shop/home.component').then((m) => m.HomeComponent) },
  { path: 'search', loadComponent: () => import('./pages/shop/search-page.component').then((m) => m.SearchPageComponent) },
  { path: 'login', loadComponent: () => import('./pages/auth/login.component').then((m) => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/auth/register.component').then((m) => m.RegisterComponent) },
  { path: 'verify-email', loadComponent: () => import('./pages/auth/verify-email.component').then((m) => m.VerifyEmailComponent) },
  { path: 'forgot-password', loadComponent: () => import('./pages/auth/forgot-password.component').then((m) => m.ForgotPasswordComponent) },
  { path: 'verification-otp', loadComponent: () => import('./pages/auth/otp-verification.component').then((m) => m.OtpVerificationComponent) },
  { path: 'reset-password', loadComponent: () => import('./pages/auth/reset-password.component').then((m) => m.ResetPasswordComponent) },
  { path: 'user', canActivate: [authGuard], loadComponent: () => import('./pages/account/user-menu-mobile.component').then((m) => m.UserMenuMobileComponent) },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/account/dashboard.component').then((m) => m.DashboardComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      { path: 'profile', loadComponent: () => import('./pages/account/profile.component').then((m) => m.ProfileComponent) },
      { path: 'myorders', loadComponent: () => import('./pages/account/my-orders.component').then((m) => m.MyOrdersComponent) },
      { path: 'address', loadComponent: () => import('./pages/account/address.component').then((m) => m.AddressComponent) },
      { path: 'category', canActivate: [adminGuard], loadComponent: () => import('./pages/admin/category-page.component').then((m) => m.CategoryPageComponent) },
      { path: 'subcategory', canActivate: [adminGuard], loadComponent: () => import('./pages/admin/sub-category-page.component').then((m) => m.SubCategoryPageComponent) },
      { path: 'upload-product', canActivate: [adminGuard], loadComponent: () => import('./pages/admin/upload-product.component').then((m) => m.UploadProductComponent) },
      { path: 'product', canActivate: [adminGuard], loadComponent: () => import('./pages/admin/product-admin.component').then((m) => m.ProductAdminComponent) },
    ],
  },
  { path: 'product/:product', loadComponent: () => import('./pages/shop/product-details.component').then((m) => m.ProductDetailsComponent) },
  { path: 'cart', loadComponent: () => import('./layout/cart-drawer.component').then((m) => m.CartDrawerComponent) },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./pages/shop/checkout.component').then((m) => m.CheckoutComponent) },
  { path: 'success', loadComponent: () => import('./pages/shop/order-result.component').then((m) => m.OrderResultComponent), data: { ok: true } },
  { path: 'cancel', loadComponent: () => import('./pages/shop/order-result.component').then((m) => m.OrderResultComponent), data: { ok: false } },
  // Keep these last, because they match any two-part address.
  { path: ':category/:subCategory', loadComponent: () => import('./pages/shop/product-list.component').then((m) => m.ProductListComponent) },
  { path: '**', redirectTo: '' },
];
