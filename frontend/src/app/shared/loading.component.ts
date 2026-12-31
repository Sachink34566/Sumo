import { Component } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  template: `
    <div class="flex justify-center items-center" role="status">
      <span class="w-5 h-5 rounded-full border-2 border-gray-200 border-t-primary-200 animate-spin"></span>
      <span class="sr-only">Loading...</span>
    </div>
  `,
})
export class LoadingComponent {}
