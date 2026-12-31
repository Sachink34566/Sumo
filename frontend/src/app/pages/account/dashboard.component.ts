import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UserMenuComponent } from '../../layout/user-menu.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterOutlet, UserMenuComponent],
  template: `
    <section class="bg-white">
      <div class="container mx-auto p-3 grid lg:grid-cols-[250px,1fr]">
        <aside class="py-4 sticky top-24 h-fit hidden lg:block border-r"><app-user-menu /></aside>
        <div class="min-h-[75vh] min-w-0"><router-outlet /></div>
      </div>
    </section>
  `,
})
export class DashboardComponent {}
