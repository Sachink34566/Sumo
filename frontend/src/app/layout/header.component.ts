import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { IconComponent } from '../shared/icon.component';
import { RupeesPipe } from '../shared/pipes';
import { CartDrawerComponent } from './cart-drawer.component';
import { SearchComponent } from './search.component';
import { UserMenuComponent } from './user-menu.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, IconComponent, RupeesPipe, CartDrawerComponent, SearchComponent, UserMenuComponent],
  templateUrl: './header.component.html',
  host: { class: 'block sticky top-0 z-40' },
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly cartOpen = signal(false);

  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url.split('?')[0]),
    ),
    { initialValue: '' },
  );
  readonly isSearchPage = computed(() => this.path() === '/search');
}
