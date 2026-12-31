import { DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/** Emits when the element scrolls into view. Put it under a list to load the next page. */
@Directive({ selector: '[appInView]', standalone: true })
export class InViewDirective {
  readonly appInView = output();

  constructor() {
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && this.appInView.emit(),
      { rootMargin: '200px' },
    );
    observer.observe(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}
