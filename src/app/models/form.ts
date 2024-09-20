import { FormControl } from '@angular/forms';

export type FormType<T> = {
  [key in keyof T]: FormControl;
};
