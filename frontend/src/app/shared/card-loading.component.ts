import { Component } from '@angular/core';

@Component({
  selector: 'app-card-loading',
  standalone: true,
  template: `
    <div class="border p-2 lg:p-4 grid gap-1 lg:gap-3 min-w-36 lg:min-w-52 rounded bg-white animate-pulse">
      <div class="min-h-24 bg-blue-50 rounded"></div>
      <div class="p-2 lg:p-3 bg-blue-50 rounded w-20"></div>
      <div class="p-2 lg:p-3 bg-blue-50 rounded"></div>
      <div class="p-2 lg:p-3 bg-blue-50 rounded w-14"></div>
      <div class="flex items-center justify-between gap-3">
        <div class="p-2 lg:p-3 bg-blue-50 rounded w-20"></div>
        <div class="p-2 lg:p-3 bg-blue-50 rounded w-20"></div>
      </div>
    </div>
  `,
})
export class CardLoadingComponent {}
