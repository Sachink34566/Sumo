import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="fixed top-4 inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <p class="bg-white shadow-lg rounded px-4 py-2 border-l-4"
          [class.border-green-600]="toast.type === 'success'" [class.border-red-500]="toast.type === 'error'">
          {{ toast.text }}
        </p>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly service = inject(ToastService);
}
