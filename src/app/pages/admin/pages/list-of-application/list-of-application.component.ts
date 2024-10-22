import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { finalize, first, switchMap } from 'rxjs';

import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DropdownModule } from 'primeng/dropdown';
import { MenuModule } from 'primeng/menu';
import { Ripple } from 'primeng/ripple';
import { TableModule, TablePageEvent } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';

import { BirthCertificate, Status } from '../../../../models/birth.certificate';
import { BirthCertificateService } from '../../../../services/birth-certificate.service';

@Component({
  selector: 'app-list-of-application',
  standalone: true,
  imports: [
    TableModule,
    Button,
    AsyncPipe,
    TagModule,
    DropdownModule,
    FormsModule,
    ReactiveFormsModule,
    ConfirmPopupModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    MenuModule,
    CardModule,
    Ripple,
  ],
  templateUrl: './list-of-application.component.html',
  styleUrl: './list-of-application.component.scss',
  providers: [ConfirmationService, MessageService],
})
export class ListOfApplicationComponent implements OnInit {
  private birthCertificateService = inject(BirthCertificateService);
  public listOfApplication: BirthCertificate[] = [];
  private router = inject(Router);
  private activateRoute = inject(ActivatedRoute);

  public params: Params = {
    limit: 5,
    page: 1,
  };
  public count: number = 0;

  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  public items: MenuItem[] = [
    {
      label: Status.WAITING_ON_APPLICANT,
    },
    {
      label: Status.COMPLETED,
    },
    {
      label: Status.CANCELLED,
    },
    {
      label: Status.APPROVED,
    },
    {
      label: Status.READY_TO_REVIEW,
    },
  ];

  public isLoading = false;

  ngOnInit(): void {
    this.activateRoute.queryParams
      .pipe(
        switchMap((params) => {
          this.isLoading = true;
          this.params = { ...this.params, ...params };
          return this.birthCertificateService.get(this.params);
        }),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe((data) => {
        this.listOfApplication = data.data;
        this.count = data.count;
        this.isLoading = false;
      });
  }

  onDelete(id: string): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to delete this record?',
      accept: () => {
        this.birthCertificateService
          .delete(id)
          .pipe(first())
          .subscribe(() => {
            this.listOfApplication = this.listOfApplication.filter(
              (application) => application.id !== id,
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate deleted successfully',
            });
          });
      },
    });
  }

  rollBack(id: string): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to rollback this record?',
      accept: () => {
        this.birthCertificateService
          .rollback(id)
          .pipe(first())
          .subscribe(() => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate rollbacked successfully',
            });
          });
      },
    });
  }

  onEdit(id: string): void {
    this.router.navigate([`/family-details/${id}`]);
  }

  onPageChange(tablePageEvent: TablePageEvent): void {
    this.router.navigate([], {
      queryParams: {
        page: tablePageEvent.first / tablePageEvent.rows + 1,
        limit: tablePageEvent.rows,
      },
      queryParamsHandling: 'merge',
    });
  }

  getItems(status: Status) {
    return this.items.filter((it) => it.label !== status);
  }

  toggle(id: string, status: Status): void {
    this.confirmationService.confirm({
      header: 'Confirmation',
      message: 'Are you sure you want to update this record?',
      accept: () => {
        this.birthCertificateService
          .patch(id, { status })
          .pipe(first())
          .subscribe(() => {
            this.listOfApplication = this.listOfApplication.filter(
              (it) => it.id !== id,
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate updated successfully',
            });
          });
      },
    });
  }
}
