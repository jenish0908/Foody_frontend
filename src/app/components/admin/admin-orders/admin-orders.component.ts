import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.css']
})
export class AdminOrdersComponent implements OnInit {
  orders: any[] = [];
  availableDeliveryBoys: any[] = [];
  loading = true;

  // per-order dropdown state
  assigningOrder: { [orderId: string]: boolean } = {};
  selectedDeliveryBoy: { [orderId: string]: string } = {};

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.apiService.adminGetOrders().subscribe({
      next: (data: any[]) => {
        this.orders = data ? [...data] : [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  trackByOrderId(index: number, order: any): any {
    return order._id || order.id || index;
  }

  updateStatus(orderId: string, event: any) {
    const status = (event.target as HTMLSelectElement).value;
    this.apiService.adminUpdateOrderStatus(orderId, status).subscribe({
      next: () => {
        this.loadOrders();
        this.toastService.success('Order status updated successfully');
      },
      error: (err: any) => {
        this.toastService.error(err.error?.message || 'Failed to update order status');
        this.loadOrders();
      }
    });
  }

  startAssign(order: any) {
    this.apiService.adminGetAvailableDeliveryBoys().subscribe({
      next: (boys: any[]) => {
        if (order.deliveryBoy) {
          const alreadyIn = boys.find((b: any) => b._id === order.deliveryBoy._id);
          if (!alreadyIn) boys = [order.deliveryBoy, ...boys];
        }
        this.availableDeliveryBoys = boys;
        this.selectedDeliveryBoy[order._id] = order.deliveryBoy?._id || '';
        this.assigningOrder[order._id] = true;
        this.cdr.detectChanges();
      },
      error: () => this.toastService.error('Failed to load delivery boys')
    });
  }

  cancelAssign(orderId: string) {
    this.assigningOrder[orderId] = false;
    this.cdr.detectChanges();
  }

  saveAssign(orderId: string) {
    const boyId = this.selectedDeliveryBoy[orderId];
    if (!boyId) {
      this.toastService.warning('Please select a delivery boy');
      return;
    }
    this.apiService.adminUpdateDeliveryPerson(orderId, boyId).subscribe({
      next: () => {
        this.assigningOrder[orderId] = false;
        this.loadOrders();
        this.toastService.success('Delivery boy assigned successfully');
      },
      error: (err: any) => this.toastService.error(err.error?.message || 'Failed to assign delivery boy')
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  getItemTotal(item: any): string {
    return (item.price * item.quantity).toFixed(2);
  }

  formatPrice(amount: number): string {
    return amount.toFixed(2);
  }
}
