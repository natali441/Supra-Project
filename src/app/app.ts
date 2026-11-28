import { Component, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import {
  ActivatedRoute, NavigationCancel, NavigationEnd, NavigationError, ResolveStart,
  Router, RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { Header } from './shared/header';
import { StatusMessage } from './shared/status-message';

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet, StatusMessage],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly meta = inject(Meta);

  protected readonly resolving = toSignal(this.router.events.pipe(
    filter((event) => event instanceof ResolveStart || event instanceof NavigationEnd
      || event instanceof NavigationCancel || event instanceof NavigationError),
    map((event) => event instanceof ResolveStart),
  ), { initialValue: false });

  constructor() {
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe(() => {
      const description: unknown = this.route.firstChild?.snapshot.data['description'];
      if (typeof description === 'string') {
        this.meta.updateTag({ name: 'description', content: description });
      }
    });
  }
}
