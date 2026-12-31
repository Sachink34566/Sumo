import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { CatalogService } from './core/catalog.service';
import { CartMobileLinkComponent } from './layout/cart-mobile-link.component';
import { FooterComponent } from './layout/footer.component';
import { HeaderComponent } from './layout/header.component';
import { ToastContainerComponent } from './shared/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, CartMobileLinkComponent, ToastContainerComponent],
  template: `
    <app-header />
    <main class="min-h-[78vh]"><router-outlet /></main>
    <app-footer />
    @if (showCartLink()) { <app-cart-mobile-link /> }
    <app-toast-container />
  `,
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split('?')[0]),
    ),
    { initialValue: '' },
  );
  readonly showCartLink = computed(() => !['/checkout', '/cart'].includes(this.path()));

  constructor() {
    const catalog = inject(CatalogService);
    catalog.loadCategories();
    catalog.loadSubCategories();
  }
}
