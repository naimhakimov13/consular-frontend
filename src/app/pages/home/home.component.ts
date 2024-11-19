import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Button } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';

import { EmailConfirmComponent } from '../../components/email-confirm/email-confirm.component';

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
  providers: [DialogService],
})
export class HomeComponent {
  private router = inject(Router);
  private dialogService = inject(DialogService);

  public readonly buttons: ButtonInterface[] = [
    {
      name: 'eVisa',
      link: 'https://www.evisa.tj/index.evisa.html#/apply',
      disabled: false,
    },
    { name: 'Birth Certificate', link: 'family-details', disabled: false },
    { name: 'Death Certificate', link: '', disabled: true },
    { name: 'Marriage Certificate', link: '', disabled: true },
    { name: 'Passport', link: '', disabled: true },
  ];

  selectButton(btn: ButtonInterface): void {
    if (btn.link.includes('http')) {
      window.open(btn.link, '_blank');
      return;
    }

    if (btn.link === 'family-details' && !localStorage.getItem('email')) {
      this.showDialog();
      return;
    }
    this.router.navigate([btn.link]);
  }

  showDialog(): void {
    this.dialogService.open(EmailConfirmComponent, {
      width: '350px',
      header: 'Email',
    });
  }
}
