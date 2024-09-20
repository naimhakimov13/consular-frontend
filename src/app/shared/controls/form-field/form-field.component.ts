import { booleanAttribute, Component, Input, input } from '@angular/core';
import { AbstractControl, FormControl } from '@angular/forms';

@Component({
  selector: 'app-form-field',
  standalone: true,
  imports: [],
  templateUrl: './form-field.component.html',
  styleUrl: './form-field.component.scss',
})
export class FormFieldComponent {
  @Input({ transform: booleanAttribute }) required = false;

  label = input<string>('');
  @Input() control: AbstractControl = new FormControl('');

  get errorKey() {
    return Object.keys(this.control.errors ?? {})[0];
  }
}
