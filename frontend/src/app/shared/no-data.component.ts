import { Component, input } from '@angular/core';

@Component({
  selector: 'app-no-data',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center p-4 gap-2">
      <img src="images/no-data.webp" alt="" class="w-36" />
      <p class="text-neutral-500">{{ text() }}</p>
    </div>
  `,
})
export class NoDataComponent {
  readonly text = input('No Data');
}
