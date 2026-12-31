import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';
import { ImageUrlPipe } from './pipes';

@Component({
  selector: 'app-view-image',
  standalone: true,
  imports: [IconComponent, ImageUrlPipe],
  template: `
    <section class="overlay" role="dialog" aria-modal="true">
      <div class="dialog max-w-md">
        <button type="button" (click)="closed.emit()" class="block ml-auto" aria-label="Close">
          <app-icon name="close" [size]="25" />
        </button>
        <img [src]="url() | imageUrl" alt="Full size" class="w-full max-h-[70vh] object-scale-down" />
      </div>
    </section>
  `,
})
export class ViewImageComponent {
  readonly url = input.required<string>();
  readonly closed = output();
}
