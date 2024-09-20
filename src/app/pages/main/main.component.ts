import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

interface ButtonInterface {
  name: string;
  link: string;
  disabled: boolean;
}

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [RouterLink, ButtonModule],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
})
export class MainComponent {
  public readonly buttons: ButtonInterface[] = [
    { name: 'Birth Certificate', link: 'family-details', disabled: false },
    { name: 'Visa', link: '', disabled: true },
    { name: 'Passport', link: '', disabled: true },
    { name: 'Vakolatnoma', link: '', disabled: true },
  ];
}
