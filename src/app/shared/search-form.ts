import { Component, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime } from 'rxjs';
import { SearchMode, SearchTerm, isValidTerm } from '../core/search';
import { Icon } from './icon';

@Component({
  selector: 'app-search-form',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './search-form.html',
  styleUrl: './search-form.css',
})
export class SearchForm {
  readonly query = input('');
  readonly mode = input<SearchMode>('name');
  readonly live = input(false);
  readonly search = output<SearchTerm>();

  protected readonly modes: ReadonlyArray<{ value: SearchMode; label: string }> = [
    { value: 'name', label: 'სახელით' },
    { value: 'ingredient', label: 'ინგრედიენტით' },
    { value: 'letter', label: 'ასოთი' },
  ];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    query: '',
    mode: 'name' as SearchMode,
  });

  protected readonly invalid = signal(false);
  private readonly changes = new Subject<void>();

  constructor() {
    effect(() => {
      const term = { query: this.query(), mode: this.mode() };
      this.form.setValue(term, { emitEvent: false });
      this.invalid.set(!isValidTerm(term));
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.invalid.set(false);
      if (this.live()) this.changes.next();
    });

    this.changes.pipe(debounceTime(320), takeUntilDestroyed()).subscribe(() => this.submit());
  }

  protected submit(): void {
    const { query, mode } = this.form.getRawValue();
    const term = { query: query.trim(), mode };
    this.invalid.set(!isValidTerm(term));
    if (!this.invalid()) this.search.emit(term);
  }
}
