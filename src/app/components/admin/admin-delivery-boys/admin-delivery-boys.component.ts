import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';
import { DigitsOnlyDirective } from '../../../directives/digits-only.directive';

@Component({
  selector: 'app-admin-delivery-boys',
  standalone: true,
  imports: [CommonModule, FormsModule, DigitsOnlyDirective],
  templateUrl: './admin-delivery-boys.component.html',
  styleUrls: ['./admin-delivery-boys.component.css']
})
export class AdminDeliveryBoysComponent implements OnInit {
  deliveryBoys: any[] = [];
  loading = true;
  showForm = false;
  editingId: string | null = null;

  form = { name: '', phone: '', isActive: true };

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadDeliveryBoys();
  }

  loadDeliveryBoys() {
    this.loading = true;
    this.apiService.adminGetDeliveryBoys().subscribe({
      next: (data: any[]) => {
        this.deliveryBoys = data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openAddForm() {
    this.editingId = null;
    this.form = { name: '', phone: '', isActive: true };
    this.showForm = true;
  }

  openEditForm(boy: any) {
    this.editingId = boy._id;
    this.form = { name: boy.name, phone: boy.phone, isActive: boy.isActive };
    this.showForm = true;
  }

  cancelForm() {
    this.showForm = false;
    this.editingId = null;
  }

  saveDeliveryBoy() {
    const name = this.form.name.trim();
    const phone = this.form.phone.trim();

    if (!name) {
      this.toastService.warning('Name is required');
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      this.toastService.warning('Enter a valid 10-digit phone number');
      return;
    }

    const payload = { name, phone, isActive: this.form.isActive };

    if (this.editingId) {
      this.apiService.adminUpdateDeliveryBoy(this.editingId, payload).subscribe({
        next: () => {
          this.toastService.success('Delivery boy updated');
          this.cancelForm();
          this.loadDeliveryBoys();
        },
        error: (err: any) => this.toastService.error(err.error?.message || 'Update failed')
      });
    } else {
      this.apiService.adminCreateDeliveryBoy(payload).subscribe({
        next: () => {
          this.toastService.success('Delivery boy added');
          this.cancelForm();
          this.loadDeliveryBoys();
        },
        error: (err: any) => this.toastService.error(err.error?.message || 'Create failed')
      });
    }
  }

  deleteDeliveryBoy(id: string) {
    if (!confirm('Delete this delivery boy?')) return;
    this.apiService.adminDeleteDeliveryBoy(id).subscribe({
      next: () => {
        this.toastService.success('Delivery boy deleted');
        this.loadDeliveryBoys();
      },
      error: (err: any) => this.toastService.error(err.error?.message || 'Delete failed')
    });
  }
}
