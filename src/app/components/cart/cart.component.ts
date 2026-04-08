import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { DigitsOnlyDirective } from '../../directives/digits-only.directive';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, DigitsOnlyDirective],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cart: any = null;
  loading = true;
  deliveryAddress = '';
  orderNote = '';
  contactPhone = '';
  checkoutLoading = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user?.phone) {
      this.contactPhone = user.phone;
    }
    this.loadCart();
  }

  loadCart() {
    this.loading = true;
    this.apiService.getCart().subscribe({
      next: (data) => {
        this.cart = data;
        this.loading = false;
        
        // Force change detection
        this.cdr.detectChanges();
        
        // Safety check to ensure cart persists
        setTimeout(() => {
          if (!this.cart && data) {
            this.cart = data;
            this.cdr.detectChanges();
          }
        }, 100);
      },
      error: (err) => {
        console.error('Error loading cart:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get totalAmount(): number {
    if (!this.cart || !this.cart.items) return 0;
    return this.cart.items.reduce((sum: number, item: any) => {
      return sum + (item.dish.price * item.quantity);
    }, 0);
  }

  get deliveryFee(): number {
    return 50; // ₹50 delivery fee
  }

  get grandTotal(): number {
    return this.totalAmount + this.deliveryFee;
  }

  updateQuantity(itemId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }
    this.apiService.updateCartItem(itemId, quantity).subscribe({
      next: () => {
        // Reload cart to get updated data
        this.loadCart();
        this.toastService.success('Quantity updated');
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update quantity');
      }
    });
  }

  removeItem(itemId: string) {
    this.apiService.removeFromCart(itemId).subscribe({
      next: () => {
        this.loadCart();
        this.toastService.success('Item removed from cart');
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to remove item');
      }
    });
  }

  checkout() {
    if (!this.deliveryAddress.trim()) {
      this.toastService.warning('Please enter a delivery address');
      return;
    }

    if (this.contactPhone && this.contactPhone.length !== 10) {
      this.toastService.warning('Phone number must be exactly 10 digits');
      return;
    }

    this.checkoutLoading = true;
    this.apiService.createOrder(this.deliveryAddress, this.orderNote, this.contactPhone).subscribe({
      next: () => {
        this.toastService.success('Order placed successfully!');
        setTimeout(() => {
          this.router.navigate(['/orders']);
        }, 500);
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to place order');
        this.checkoutLoading = false;
      }
    });
  }

  getItemTotal(item: any): string {
    return (item.dish.price * item.quantity).toFixed(2);
  }

  formatPrice(amount: number): string {
    return amount.toFixed(2);
  }

  trackByItemId(index: number, item: any): any {
    return item._id || item.id || index;
  }
}
