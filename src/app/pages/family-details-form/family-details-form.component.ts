import { Component, inject, OnInit } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { finalize, first, forkJoin, map, Observable } from 'rxjs';

import { AccordionModule } from 'primeng/accordion';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { StepperModule } from 'primeng/stepper';
import { StepsModule } from 'primeng/steps';
import { ToastModule } from 'primeng/toast';

import { DragDropFileUploadComponent } from '../../components/drag-drop-file-upload/drag-drop-file-upload.component';
import { ParentFormComponent } from '../../components/parent-form/parent-form.component';
import { COUNTRIES } from '../../helpers/countries';
import { BirthCertificateService } from '../../services/birth-certificate.service';
import { UploadFileService } from '../../services/upload.file.service';
import { FormFieldComponent } from '../../shared';

@Component({
  selector: 'app-family-details-form',
  standalone: true,
  imports: [
    AccordionModule,
    ButtonModule,
    ReactiveFormsModule,
    DividerModule,
    FormFieldComponent,
    InputTextModule,
    CalendarModule,
    ParentFormComponent,
    DropdownModule,
    Ripple,
    ToastModule,
    StepsModule,
    StepperModule,
    DragDropFileUploadComponent,
  ],
  templateUrl: './family-details-form.component.html',
  styleUrl: './family-details-form.component.scss',
  providers: [MessageService, DynamicDialogRef, DynamicDialogConfig],
})
export class FamilyDetailsFormComponent implements OnInit {
  public form!: FormGroup;
  public genders = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  private birthCertificateService = inject(BirthCertificateService);
  private messageService = inject(MessageService);
  private id: string = '';
  private router = inject(Router);
  protected readonly countries = COUNTRIES;
  public isLoading: boolean = false;
  private fileUploadService = inject(UploadFileService);
  public ref = inject(DynamicDialogRef);
  public config = inject(DynamicDialogConfig<{ id: string }>);

  ngOnInit(): void {
    this.initializeForm();

    if (this.config.data) {
      this.id = this.config.data.id;
    }

    if (this.id) {
      this.birthCertificateService
        .getById(this.id)
        .pipe(first())
        .subscribe((birthCertificateData) => {
          const normalizedBirthCertificateData = {
            ...birthCertificateData,
            father: this.normalizeParentData(birthCertificateData.father),
            mother: this.normalizeParentData(birthCertificateData.mother),
            children: birthCertificateData.children.map((child) =>
              this.normalizeChildData(child),
            ),
          };
          this.form.patchValue(normalizedBirthCertificateData);
        });
    }
  }

  private normalizeParentData(parentData: any): any {
    return {
      ...parentData,
      dateOfBirth: this.normalizeDate(parentData.dateOfBirth),
      dateOfIssue: this.normalizeDate(parentData.dateOfBirth),
      startDate: this.normalizeDate(parentData.startDate),
      expirationDate: this.normalizeDate(parentData.expirationDate),
    };
  }

  private normalizeChildData(childData: any): any {
    return {
      ...childData,
      dateOfBirth: this.normalizeDate(childData.dateOfBirth),
    };
  }

  private normalizeDate(date: string) {
    return new Date(date);
  }

  addChild(): void {
    (this.form.get('children') as FormArray).push(this.createChildForm());
  }

  removeChild(index: number) {
    (this.form.get('children') as FormArray).removeAt(index);
  }

  get children() {
    return this.form.get('children') as FormArray;
  }

  get childrenControls() {
    return (this.form.get('children') as FormArray).controls as FormGroup[];
  }

  get father(): FormGroup {
    return this.form.get('father') as FormGroup;
  }

  get mother(): FormGroup {
    return this.form.get('mother') as FormGroup;
  }

  get additionalDocuments(): FormGroup {
    return this.form.get('additionalDocuments') as FormGroup;
  }

  private initializeForm(): void {
    this.form = new FormGroup({
      father: this.createParentForm(),
      mother: this.createParentForm(),
      children: new FormArray([this.createChildForm()]),
      additionalDocuments: new FormGroup({
        marriageCertificate: new FormControl('', Validators.required),
        proofOfPayment: new FormControl('', Validators.required),
        statements: new FormControl('', Validators.required),
      }),
      email: new FormControl('', [Validators.required, Validators.email]),
    });
  }

  private createChildForm(): FormGroup {
    return new FormGroup({
      firstName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', Validators.required),
      placeOfBirth: new FormControl('', Validators.required),
      countryOfBirth: new FormControl('', Validators.required),
      dadsNationality: new FormControl('', Validators.required),
      momsNationality: new FormControl('', Validators.required),
      numChildrenInFamily: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(100),
      ]),
    });
  }

  private createParentForm(): FormGroup {
    return new FormGroup({
      fullName: new FormControl('', Validators.required),
      dateOfBirth: new FormControl('', Validators.required),
      countryOfCitizenship: new FormControl('', Validators.required),
      placeOfIssue: new FormControl('', Validators.required),
      dateOfIssue: new FormControl('', Validators.required),
      expirationDate: new FormControl('', Validators.required),
      passportImage: new FormControl('', Validators.required),
      placeOfWork: new FormControl(null),
      professionTitle: new FormControl(null),
      startDate: new FormControl(null),
      proofOfUKAddress: new FormControl('', Validators.required),
      permanentHomeAddress: new FormControl('', Validators.required),
    });
  }

  onSubmit(): void {
    const formData = this.form.value;

    const observable = this.id
      ? this.birthCertificateService.patch(this.id, formData)
      : this.birthCertificateService.post(formData);

    observable
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: () => {
          this.form.reset();
          if (this.id) {
            this.ref.close();
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Birth certificate updated successfully',
            });
          } else {
            this.router.navigate(['/success-page']);
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: `Failed to ${this.id ? 'update' : 'create'} birth certificate`,
          });
        },
      });
  }

  uploadFilesBeforeSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Form is invalid',
      });
    }

    const fileUploadObservables: Observable<string>[] = [];

    // Handle father's file uploads
    if (this.form.value.father.passportImage instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.father.passportImage,
          'father',
          'passportImage',
        ),
      );
    }

    if (this.form.value.father.proofOfUKAddress instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.father.proofOfUKAddress,
          'father',
          'proofOfUKAddress',
        ),
      );
    }

    // Handle mother's file uploads
    if (this.form.value.mother.passportImage instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.mother.passportImage,
          'mother',
          'passportImage',
        ),
      );
    }

    if (this.form.value.mother.proofOfUKAddress instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.mother.proofOfUKAddress,
          'mother',
          'proofOfUKAddress',
        ),
      );
    }

    // Handle additional documents file uploads
    if (
      this.form.value.additionalDocuments.marriageCertificate instanceof File
    ) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.marriageCertificate,
          'additionalDocuments',
          'marriageCertificate',
        ),
      );
    }

    if (this.form.value.additionalDocuments.proofOfPayment instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.proofOfPayment,
          'additionalDocuments',
          'proofOfPayment',
        ),
      );
    }

    if (this.form.value.additionalDocuments.statements instanceof File) {
      fileUploadObservables.push(
        this.uploadFile(
          this.form.value.additionalDocuments.statements,
          'additionalDocuments',
          'statements',
        ),
      );
    }

    this.isLoading = true;

    if (!fileUploadObservables.length) {
      return this.onSubmit();
    }

    // Use forkJoin to wait for all uploads to complete
    forkJoin(fileUploadObservables)
      .pipe(first())
      .subscribe({
        next: () => {
          this.onSubmit();
        },
        error: (err) => {
          this.isLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to upload files',
          });
        },
      });
  }

  private uploadFile(
    file: any,
    formGroupName: string,
    formControlName: string,
  ): Observable<string> {
    return this.fileUploadService.upload(file).pipe(
      map((url: string) => {
        this.form.patchValue({
          [formGroupName]: {
            [formControlName]: url,
          },
        });
        return url;
      }),
    );
  }

  nextParent(parent: FormGroup, nextCallback: any): void {
    parent.markAllAsTouched();
    parent.valid && nextCallback.emit();
  }

  nextStep(nextCallback: any): void {
    this.children.markAllAsTouched();
    this.children.valid && nextCallback.emit();
  }

  public get isEdit(): boolean {
    return Boolean(this.id);
  }
}
