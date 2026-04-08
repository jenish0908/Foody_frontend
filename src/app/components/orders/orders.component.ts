import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.apiService.getOrders().subscribe({
      next: (data) => {
        this.orders = data ? [...data] : [];
        this.loading = false;
        this.cdr.detectChanges();
        
        // Safety check to ensure orders persist
        setTimeout(() => {
          if (this.orders.length === 0 && data && data.length > 0) {
            this.orders = [...data];
            this.cdr.detectChanges();
          }
        }, 100);
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  trackByOrderId(index: number, order: any): any {
    return order._id || order.id || index;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatStatus(status: string): string {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  getItemTotal(item: any): string {
    return (item.price * item.quantity).toFixed(2);
  }

  formatPrice(amount: number): string {
    return amount.toFixed(2);
  }
}
