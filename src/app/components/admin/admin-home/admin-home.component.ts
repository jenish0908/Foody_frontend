import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-home.component.html',
  styleUrls: ['./admin-home.component.css']
})
export class AdminHomeComponent implements OnInit {
  analytics: any = null;
  loading = true;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAnalytics();
  }

  loadAnalytics() {
    this.loading = true;
    this.apiService.adminGetAnalytics().subscribe({
      next: (data) => {
        this.analytics = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading analytics:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatPrice(amount: number): string {
    return amount ? amount.toFixed(2) : '0.00';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusColor(status: string): string {
    const colors: any = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      preparing: '#8b5cf6',
      out_for_delivery: '#06b6d4',
      delivered: '#10b981',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  }

  formatStatus(status: string): string {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  getOrderStatuses(): Array<{key: string, value: number}> {
    if (!this.analytics || !this.analytics.orderStatus) return [];
    return Object.entries(this.analytics.orderStatus).map(([key, value]) => ({
      key,
      value: value as number
    }));
  }

  getStatusPercentage(statusKey: string): number {
    if (!this.analytics || !this.analytics.orderStatus || !this.analytics.totals?.orders) return 0;
    const statusCount = this.analytics.orderStatus[statusKey] || 0;
    const totalOrders = this.analytics.totals.orders;
    return totalOrders > 0 ? (statusCount / totalOrders) * 100 : 0;
  }
}
