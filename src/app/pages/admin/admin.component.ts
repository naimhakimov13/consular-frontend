import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

import { Status } from '../../models/birth.certificate';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterLink, RouterOutlet, ConfirmDialogModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
  providers: [ConfirmationService],
})
export class AdminComponent implements OnInit {
  public nameOfStatus: { [key in string]: string } = {
    [Status.WAITING_ON_APPLICANT]: 'Waiting on applicant',
    [Status.COMPLETED]: 'Completed',
    [Status.CANCELLED]: 'Cancelled',
    [Status.APPROVED]: 'Approved',
    [Status.READY_TO_REVIEW]: 'Ready to review',
  };

  public listOfStatus = Object.values(Status).map((status) => ({
    label: this.nameOfStatus[status],
    value: status,
  }));

  private router = inject(Router);
  private activateRoute = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private confirmationService = inject(ConfirmationService);
  private authService = inject(AuthService);
  public activeStatus!: Status;

  ngOnInit(): void {
    this.activateRoute.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        if (params['status']) {
          this.activeStatus = params['status'] as Status;
        }
      });

    if (!this.activeStatus) {
      this.statusChange(Status.READY_TO_REVIEW);
    }
  }

  statusChange(value: string): void {
    this.router.navigate([], {
      queryParams: { status: value },
    });
  }

  logout(): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to logout?',
      accept: () => {
        this.authService.logout();
      },
    });
  }
}
