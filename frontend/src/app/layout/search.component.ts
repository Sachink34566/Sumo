import { Component, DestroyRef, ElementRef, effect, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import { IconComponent } from '../shared/icon.component';

const EXAMPLES = ['milk', 'bread', 'sugar', 'paneer', 'chocolate', 'curd', 'rice', 'egg', 'chips'];

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="w-full lg:min-w-[420px] h-11 lg:h-12 rounded-lg border overflow-hidden flex items-center
      text-neutral-500 bg-slate-50 focus-within:border-primary-200">
      @if (active()) {
        <a routerLink="/" class="lg:hidden flex p-2 m-1 bg-white rounded-full shadow-md" aria-label="Back to home">
          <app-icon name="arrowLeft" [size]="18" />
        </a>
        <app-icon name="search" [size]="22" class="hidden lg:inline-flex p-3" />
        <input #box type="search" [value]="text()" (input)="typed.next(box.value)" aria-label="Search products"
          placeholder="Search for atta dal and more." class="bg-transparent w-full h-full outline-none pr-2" />
      } @else {
        <a routerLink="/search" class="w-full h-full flex items-center" aria-label="Search products">
          <app-icon name="search" [size]="22" class="p-3" />
          <span>Search "{{ example() }}"</span>
        </a>
      }
    </div>
  `,
})
export class SearchComponent {
  private readonly router = inject(Router);

  /** True on the search page. */
  readonly active = input(false);
  readonly text = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? '');
  readonly example = signal(EXAMPLES[0]);
  readonly typed = new Subject<string>();
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

  constructor() {
    this.typed.pipe(debounceTime(300), takeUntilDestroyed()).subscribe((q) =>
      this.router.navigate(['/search'], { queryParams: { q: q || null }, replaceUrl: true }));

    effect(() => {
      const box = this.box()?.nativeElement;
      if (!box) return;
      box.value = this.router.parseUrl(this.router.url).queryParams['q'] ?? '';
      if (box.offsetParent) box.focus();
    });

    let index = 0;
    const timer = setInterval(() => this.example.set(EXAMPLES[++index % EXAMPLES.length]), 2000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
