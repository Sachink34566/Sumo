import { Component, computed, input, model } from '@angular/core';
import { Category } from '../../core/models';
import { IconComponent } from '../../shared/icon.component';

/** A dropdown where more than one item can be chosen. */
@Component({
  selector: 'app-category-picker',
  standalone: true,
  imports: [IconComponent],
  template: `
    <label class="grid gap-1">
      <span class="font-medium">{{ label() }}</span>
      <select #box class="field" (change)="add(box.value); box.value = ''">
        <option value="">Select {{ label() }}</option>
        @for (option of available(); track option._id) { <option [value]="option._id">{{ option.name }}</option> }
      </select>
    </label>
    <div class="flex flex-wrap gap-2 mt-2">
      @for (item of selected(); track item._id) {
        <span class="text-sm flex items-center gap-1 bg-blue-50 border rounded px-2">
          {{ item.name }}
          <button type="button" (click)="remove(item)" class="hover:text-red-500 flex" [attr.aria-label]="'Remove ' + item.name">
            <app-icon name="close" [size]="18" />
          </button>
        </span>
      }
    </div>
  `,
})
export class CategoryPickerComponent {
  readonly label = input.required<string>();
  readonly options = input.required<Category[]>();
  readonly selected = model.required<Category[]>();
  readonly available = computed(() =>
    this.options().filter((option) => !this.selected().some((item) => item._id === option._id)));

  add(id: string): void {
    const option = this.options().find((item) => item._id === id);
    if (option) this.selected.update((list) => [...list, option]);
  }

  remove(item: Category): void {
    this.selected.update((list) => list.filter((other) => other._id !== item._id));
  }
}
