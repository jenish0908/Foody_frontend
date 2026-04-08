import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Params } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-restaurant-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './restaurant-detail.component.html',
  styleUrls: ['./restaurant-detail.component.css']
})
export class RestaurantDetailComponent implements OnInit, OnDestroy {
  restaurant: any = null;
  dishes: any[] = [];
  loading = true;
  dishesLoading = true;
  restaurantId = '';
  cart: any = null;
  cartLoading = false;
  private routeSubscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Get initial restaurant ID
    this.restaurantId = this.route.snapshot.paramMap.get('id') || '';
    
    if (!this.restaurantId) {
      this.loading = false;
      this.dishesLoading = false;
      return;
    }
    
    // Load initial data
    this.loadRestaurant();
    this.loadDishes();
    this.loadCart();
    
    // Subscribe to route parameter changes (only if ID actually changes)
    this.routeSubscription = this.route.params.subscribe((params: Params) => {
      const newRestaurantId = params['id'] || '';
      
      // Only reload if restaurant ID actually changed
      if (newRestaurantId && newRestaurantId !== this.restaurantId) {
        this.restaurantId = newRestaurantId;
        this.resetComponent();
        this.loadRestaurant();
        this.loadDishes();
      }
      // If ID is the same, don't do anything - preserve state
    });
  }

  ngOnDestroy() {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  resetComponent() {
    // Only reset restaurant, keep dishes until new ones load
    this.restaurant = null;
    this.loading = true;
    this.dishesLoading = true;
  }

  loadRestaurant() {
    this.loading = true;
    this.apiService.getRestaurant(this.restaurantId).subscribe({
      next: (data) => {
        this.restaurant = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading restaurant:', err);
        this.loading = false;
      }
    });
  }

  loadDishes() {
    if (!this.restaurantId) {
      this.dishesLoading = false;
      return;
    }
    
    this.dishesLoading = true;
    // Keep existing dishes visible while loading new ones
    
    this.apiService.getRestaurantDishes(this.restaurantId).subscribe({
      next: (data) => {
        // Ensure data is an array
        let dishesArray: any[] = [];
        if (Array.isArray(data)) {
          dishesArray = data;
        } else if (data && typeof data === 'object') {
          dishesArray = (data as any).dishes || (data as any).data || [];
        }
        
        // Show all dishes - only filter out if isAvailable is explicitly false
        const filteredDishes = dishesArray.filter((dish: any) => {
          return !(dish.isAvailable === false || dish.isAvailable === 'false');
        });
        
        // Set dishes with new array reference to trigger change detection
        const dishesToSet = filteredDishes.map(d => Object.freeze({ ...d }));
        this.dishes = dishesToSet;
        this.dishesLoading = false;
        
        // Force change detection immediately
        this.cdr.detectChanges();
        
        // Store backup for safety
        const dishesBackup = [...filteredDishes];
        
        // Continuous monitoring to ensure dishes persist
        const checkInterval = setInterval(() => {
          if (this.dishes.length === 0 && dishesBackup.length > 0 && !this.dishesLoading) {
            this.dishes = dishesBackup.map(d => ({ ...d }));
            this.cdr.detectChanges();
          }
        }, 200);
        
        // Clear interval after 5 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
        }, 5000);
      },
      error: (err) => {
        console.error('Error loading dishes:', err);
        this.dishesLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCart() {
    this.cartLoading = true;
    this.apiService.getCart().subscribe({
      next: (data) => {
        this.cart = data;
        this.cartLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading cart:', err);
        this.cartLoading = false;
      }
    });
  }

  getDishQuantity(dishId: string): number {
    if (!this.cart || !this.cart.items || !Array.isArray(this.cart.items)) return 0;
    const item = this.cart.items.find((item: any) => {
      const dishIdFromItem = item.dish?._id || item.dish;
      return dishIdFromItem === dishId || dishIdFromItem?.toString() === dishId?.toString();
    });
    return item ? (item.quantity || 0) : 0;
  }

  incrementQuantity(dishId: string) {
    const currentQuantity = this.getDishQuantity(dishId);
    if (currentQuantity === 0) {
      // Add new item to cart
      this.apiService.addToCart(dishId, 1).subscribe({
        next: () => {
          this.loadCart();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error adding to cart:', err);
        }
      });
    } else {
      // Find cart item ID and update quantity
      if (!this.cart || !this.cart.items) return;
      const cartItem = this.cart.items.find((item: any) => {
        const dishIdFromItem = item.dish?._id || item.dish;
        return dishIdFromItem === dishId || dishIdFromItem?.toString() === dishId?.toString();
      });
      if (cartItem && cartItem._id) {
        this.apiService.updateCartItem(cartItem._id, currentQuantity + 1).subscribe({
          next: () => {
            this.loadCart();
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error updating cart:', err);
          }
        });
      }
    }
  }

  decrementQuantity(dishId: string) {
    if (!this.cart || !this.cart.items) {
      return;
    }
    const currentQuantity = this.getDishQuantity(dishId);
    const cartItem = this.cart.items.find((item: any) => {
      const dishIdFromItem = item.dish?._id || item.dish;
      return dishIdFromItem === dishId || dishIdFromItem?.toString() === dishId?.toString();
    });
    
    if (!cartItem || !cartItem._id) {
      return;
    }
    
    if (currentQuantity <= 1) {
      // Remove item from cart
      this.apiService.removeFromCart(cartItem._id).subscribe({
        next: () => {
          this.loadCart();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error removing from cart:', err);
        }
      });
    } else {
      // Decrease quantity
      this.apiService.updateCartItem(cartItem._id, currentQuantity - 1).subscribe({
        next: () => {
          this.loadCart();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error updating cart:', err);
        }
      });
    }
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }

  trackByDishId(index: number, dish: any): any {
    return dish._id || dish.id || index;
  }
}
