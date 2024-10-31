import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { MenubarModule } from 'primeng/menubar';
import { Ripple } from 'primeng/ripple';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    MenubarModule,
    DropdownModule,
    FormsModule,
    ConfirmDialogModule,
    Ripple,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  providers: [ConfirmationService],
})
export class HeaderComponent {
  private authService = inject(AuthService);
  public isLoggedIn = this.authService.isLoggedIn;
  private confirmationService = inject(ConfirmationService);

  logout(): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to log out?',
      accept: () => {
        this.authService.logout();
      },
    });
  }
}
