import { Component, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-confirm-box',
  standalone: true,
  imports: [IconComponent],
  template: `
    <section class="overlay" role="dialog" aria-modal="true">
      <div class="dialog max-w-md">
        <div class="flex justify-between items-center gap-3">
          <h2 class="font-semibold">Permanent Delete</h2>
          <button type="button" (click)="cancelled.emit()" aria-label="Close"><app-icon name="close" [size]="25" /></button>
        </div>
        <p class="my-4">Are you sure you want to delete this permanently?</p>
        <div class="flex justify-end gap-3">
          <button type="button" (click)="cancelled.emit()"
            class="px-4 py-1 border rounded border-green-600 text-green-600 hover:bg-green-600 hover:text-white">Cancel</button>
          <button type="button" (click)="confirmed.emit()"
            class="px-4 py-1 border rounded border-red-500 text-red-500 hover:bg-red-500 hover:text-white">Delete</button>
        </div>
      </div>
    </section>
  `,
})
export class ConfirmBoxComponent {
  readonly confirmed = output();
  readonly cancelled = output();
}
