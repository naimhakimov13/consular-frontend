import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Button } from 'primeng/button';

interface ButtonInterface {
  name: string;
  link: string;
  disabled: boolean;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Button, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  public readonly buttons: ButtonInterface[] = [
    { name: 'Birth Certificate', link: 'family-details', disabled: false },
    { name: 'Visa', link: '', disabled: true },
    { name: 'Passport', link: '', disabled: true },
    { name: 'Vakolatnoma', link: '', disabled: true },
  ];
}
