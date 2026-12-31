import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { UserMenuComponent } from '../../layout/user-menu.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-user-menu-mobile',
  standalone: true,
  imports: [UserMenuComponent, IconComponent],
  template: `
    <section class="bg-white p-3">
      <button type="button" (click)="location.back()" class="block ml-auto" aria-label="Close"><app-icon name="close" [size]="25" /></button>
      <app-user-menu />
    </section>
  `,
})
export class UserMenuMobileComponent {
  readonly location = inject(Location);
}
