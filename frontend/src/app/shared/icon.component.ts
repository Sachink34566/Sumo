import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICONS, IconName, IconShape } from './icons';

@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
  template: `
    <svg aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"
      [attr.viewBox]="shape().viewBox" [attr.width]="size()" [attr.height]="size()"
      [attr.fill]="shape().outline ? 'none' : 'currentColor'"
      [attr.stroke]="shape().outline ? 'currentColor' : 'none'"
      [attr.stroke-width]="shape().outline ? 2 : 0">
      @for (path of shape().paths; track path) { <path [attr.d]="path" /> }
    </svg>
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number | string>('1em');
  readonly shape = computed<IconShape>(() => ICONS[this.name()]);
}
