import { Component, inject, OnInit } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { finalize, first } from 'rxjs';

import { AccordionModule } from 'primeng/accordion';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { StepperModule } from 'primeng/stepper';
import { StepsModule } from 'primeng/steps';
import { ToastModule } from 'primeng/toast';

import { FileUploadComponent } from '../../components/file-upload/file-upload.component';
import { ParentFormComponent } from '../../components/parent-form/parent-form.component';
import { COUNTRIES } from '../../helpers/countries';
import { BirthCertificateService } from '../../services/birth-certificate.service';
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
    FileUploadComponent,
    ToastModule,
    StepsModule,
    StepperModule,
  ],
  templateUrl: './family-details-form.component.html',
  styleUrl: './family-details-form.component.scss',
  providers: [MessageService],
})
export class FamilyDetailsFormComponent implements OnInit {
  public form!: FormGroup;
  public genders = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  private birthCertificateService = inject(BirthCertificateService);
  private activateRoute = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private id = this.activateRoute.snapshot.params['id'];
  private router = inject(Router);
  protected readonly countries = COUNTRIES;
  public isLoading: boolean = false;

  ngOnInit(): void {
    this.initializeForm();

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
      placeOfWork: new FormControl('', Validators.required),
      professionTitle: new FormControl('', Validators.required),
      startDate: new FormControl('', Validators.required),
      proofOfUKAddress: new FormControl('', Validators.required),
      permanentHomeAddress: new FormControl('', Validators.required),
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Form is invalid',
      });
    }

    const formData = this.form.value;

    const observable = this.id
      ? this.birthCertificateService.patch(this.id, formData)
      : this.birthCertificateService.post(formData);

    this.isLoading = true;

    observable
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: () => {
          this.form.reset();
          this.router.navigate(['/success-page']);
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

  nextParent(parent: FormGroup, nextCallback: any): void {
    parent.markAllAsTouched();
    parent.valid && nextCallback.emit();
  }

  nextStep(nextCallback: any): void {
    this.children.markAllAsTouched();
    this.children.valid && nextCallback.emit();
  }
}
