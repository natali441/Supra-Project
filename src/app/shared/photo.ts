import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: 'img[appPhoto]',
  host: {
    '[attr.src]': 'appPhoto() || fallback',
    '(error)': 'useFallback()',
  },
})
export class Photo {
  readonly appPhoto = input<string | null>();
  protected readonly fallback = 'photo-fallback.svg';
  private readonly image = inject<ElementRef<HTMLImageElement>>(ElementRef);

  protected useFallback(): void {
    const image = this.image.nativeElement;
    if (image.getAttribute('src') !== this.fallback) image.src = this.fallback;
  }
}
