import { Component } from '@angular/core';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [IconComponent],
  template: `
    <footer class="border-t">
      <div class="container mx-auto p-4 text-center flex flex-col lg:flex-row lg:justify-between gap-2">
        <p>© All Rights Reserved {{ year }}.</p>
        <!-- Add your own social media links here. -->
        <div class="flex items-center gap-4 justify-center text-2xl">
          <a href="https://www.facebook.com" target="_blank" rel="noopener" class="hover:text-primary-100" aria-label="Facebook"><app-icon name="facebook" /></a>
          <a href="https://www.instagram.com" target="_blank" rel="noopener" class="hover:text-primary-100" aria-label="Instagram"><app-icon name="instagram" /></a>
          <a href="https://www.linkedin.com" target="_blank" rel="noopener" class="hover:text-primary-100" aria-label="LinkedIn"><app-icon name="linkedin" /></a>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
