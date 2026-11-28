import { Component, input } from '@angular/core';

type IconName = 'heart' | 'search' | 'refresh' | 'video' | 'external' | 'trash' | 'arrow';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  styles: ':host { display: inline-flex; flex: none; width: 1em; height: 1em; }',
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly filled = input(false);
}
