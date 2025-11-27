import { CommonModule, formatDate } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { BpInputComponent } from '../../../../shared/components/bp-input/bp-input.component';
import { ModalMessageComponent } from '../../../../shared/components/modal-message/modal-message.components';
import { ProductService } from '../../services/product.service';
import { AsyncID } from '../../validators/asyncID.validator';
import { DateValidators } from '../../validators/date.validate';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    BpInputComponent,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    HttpClientModule,
    ModalMessageComponent,
  ],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
  providers: [ProductService],
})
export class ProductFormComponent implements OnInit {
  form: FormGroup;
  modalVisible = false;
  modalTitle = '';
  modalMessage = '';
  modalType: 'success' | 'error' = 'success';
  constructor(
    private fb: FormBuilder,
    private readonly productService: ProductService,
    private router: Router
  ) {
    this.form = this.fb.group({
      id: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10),
        ],
        [AsyncID(productService, false, '')],
      ],
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(100),
        ],
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(200),
        ],
      ],
      logo: ['', [Validators.required]],
      date_release: [
        null,
        [Validators.required, DateValidators.minDate(new Date())],
      ],
      date_revision: [null, [Validators.required]],
    });
  }
  ngOnInit() {
    this.setDateRevisionForOneMoreYear();
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  get valid() {
    return this.form.valid;
  }
  onSubmit() {
    if (this.valid) {
      this.productService.createProduct(this.form.getRawValue()).subscribe({
        next: () => {
          this.validateAllForm(this.form);
          this.showModal(
            'Producto actualizado',
            'Los datos se guardaron correctamente.',
            'success'
          );
          this.form.reset();
        },
        error: () => {
          this.showModal(
            'Error',
            'No se pudo actualizar el producto.',
            'error'
          );
        },
      });
    } else {
      this.validateAllForm(this.form);
    }
  }
  private validateAllForm(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      control.updateValueAndValidity();
      if (control.asyncValidator) {
        control.statusChanges.pipe(take(1)).subscribe();
      }
    });
    formGroup.updateValueAndValidity();
  }
  restart() {
    this.form.reset();
  }
  setDateRevisionForOneMoreYear() {
    this.form.get('date_release')?.valueChanges.subscribe((value) => {
      let newDate = new Date(
        new Date(value).setFullYear(new Date(value).getFullYear() + 1)
      );
      newDate.setDate(newDate.getDate() + 1);
      this.form
        .get('date_revision')
        ?.setValue(formatDate(newDate, 'yyyy-MM-dd', 'en'));
    });
  }

  showModal(title: string, message: string, type: 'success' | 'error') {
    this.modalTitle = title;
    this.modalMessage = message;
    this.modalType = type;
    this.modalVisible = true;
  }

  closeModal() {
    this.modalVisible = false;
  }
}
