import { Component, OnInit } from '@angular/core';
import { AccordionModule } from 'primeng/accordion';
import { ButtonModule } from 'primeng/button';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { FileUploadModule } from 'primeng/fileupload';
import { DropdownModule } from 'primeng/dropdown';

import { FormFieldComponent } from '../../shared';
import { ParentFormComponent } from '../../components/parent-form/parent-form.component';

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
    FileUploadModule,
    ParentFormComponent,
    DropdownModule,
  ],
  templateUrl: './family-details-form.component.html',
  styleUrl: './family-details-form.component.scss',
})
export class FamilyDetailsFormComponent implements OnInit {
  public form!: FormGroup;
  public genders = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  ngOnInit(): void {
    this.initializeForm();
  }

  addChild(): void {
    (this.form.get('children') as FormArray).push(this.createChildForm());
  }

  removeChild(index: number) {
    (this.form.get('children') as FormArray).removeAt(index);
  }

  get children() {
    return (this.form.get('children') as FormArray).controls as FormGroup[];
  }

  get father(): FormGroup {
    return this.form.get('father') as FormGroup;
  }

  get mother(): FormGroup {
    return this.form.get('mother') as FormGroup;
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
    });
  }

  private createChildForm(): FormGroup {
    return new FormGroup({
      fullName: new FormControl('', Validators.required),
      lastName: new FormControl('', Validators.required),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', Validators.required),
      placeOfBirth: new FormControl('', Validators.required),
      countryOfBirth: new FormControl('', Validators.required),
      dadsNationality: new FormControl('', Validators.required),
      momsNationality: new FormControl('', Validators.required),
      numChildrenInFamily: new FormControl('', Validators.required),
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
}
