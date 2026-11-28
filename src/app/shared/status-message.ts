import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-status-message',
  template: `
    <div class="status">
      <p [attr.role]="error() ? 'alert' : 'status'">{{ message() }}</p>
      @if (retryable()) {
        <button class="button button-outline" type="button" (click)="retry.emit()">ხელახლა ცდა</button>
      }
    </div>
  `,
  styles: `
    .status { display: grid; justify-items: start; gap: .65rem; padding: 1rem; border: 1px solid var(--border);
      border-radius: var(--radius); background: var(--surface); color: var(--muted); }
    p { margin: 0; }
    p[role="alert"] { color: var(--accent-ink); }
  `,
})
export class StatusMessage {
  readonly message = input.required<string>();
  readonly error = input(false);
  readonly retryable = input(false);
  readonly retry = output<void>();
}
