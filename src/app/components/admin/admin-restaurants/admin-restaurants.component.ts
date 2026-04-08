import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-admin-restaurants',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-restaurants">
      <div class="page-header">
        <h1>Manage Restaurants</h1>
        <button class="btn btn-primary" (click)="showAddForm = !showAddForm">
          {{ showAddForm ? 'Cancel' : '+ Add Restaurant' }}
        </button>
      </div>

      <div class="add-form card" *ngIf="showAddForm">
        <h2>{{ editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant' }}</h2>
        <form (ngSubmit)="saveRestaurant()">
          <div class="form-group">
            <label>Name</label>
            <input type="text" class="form-control" [(ngModel)]="restaurantForm.name" name="name" required>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea class="form-control" [(ngModel)]="restaurantForm.description" name="description" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Image URL</label>
            <input type="url" class="form-control" [(ngModel)]="restaurantForm.image" name="image" placeholder="https://example.com/image.jpg">
            <small class="form-text">Enter the image URL for this restaurant</small>
          </div>
          <div class="form-group">
            <label>Cuisine</label>
            <input type="text" class="form-control" [(ngModel)]="restaurantForm.cuisine" name="cuisine">
          </div>
          <div class="form-group">
            <label>Address</label>
            <input type="text" class="form-control" [(ngModel)]="restaurantForm.address" name="address">
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input type="text" class="form-control" [(ngModel)]="restaurantForm.phone" name="phone">
          </div>
          <div class="form-group">
            <label>Delivery Time (minutes)</label>
            <input type="number" class="form-control" [(ngModel)]="restaurantForm.deliveryTime" name="deliveryTime">
          </div>
          <div class="form-group">
            <label>Rating</label>
            <input type="number" class="form-control" [(ngModel)]="restaurantForm.rating" name="rating" min="0" max="5" step="0.1">
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" [(ngModel)]="restaurantForm.isActive" name="isActive">
              Active
            </label>
          </div>
          <button type="submit" class="btn btn-primary">Save</button>
        </form>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="restaurants-grid" *ngIf="!loading && restaurants && restaurants.length > 0">
        <div class="restaurant-card card" *ngFor="let restaurant of restaurants; trackBy: trackByRestaurantId">
          <div class="restaurant-image-preview" *ngIf="restaurant.image">
            <img [src]="restaurant.image" [alt]="restaurant.name" />
          </div>
          <h3>{{ restaurant.name }}</h3>
          <p class="cuisine">{{ restaurant.cuisine }}</p>
          <p>{{ restaurant.description }}</p>
          <div class="restaurant-actions">
            <button class="btn btn-secondary" (click)="editRestaurant(restaurant)">Edit</button>
            <button class="btn btn-danger" (click)="deleteRestaurant(restaurant._id)">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-restaurants {
      max-width: 1200px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .page-header h1 {
      font-size: 36px;
      font-family: 'Playfair Display', serif;
      color: #2c3e50;
    }

    .add-form {
      margin-bottom: 32px;
    }

    .add-form h2 {
      margin-bottom: 24px;
      font-family: 'Playfair Display', serif;
    }

    .restaurants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .restaurant-card h3 {
      font-size: 24px;
      margin-bottom: 8px;
      font-family: 'Playfair Display', serif;
    }

    .cuisine {
      color: #ff6b35;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .restaurant-actions {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    .restaurant-image-preview {
      width: 100%;
      height: 200px;
      margin-bottom: 16px;
      border-radius: 12px;
      overflow: hidden;
    }

    .restaurant-image-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .form-text {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      color: #666;
    }
  `]
})
export class AdminRestaurantsComponent implements OnInit {
  restaurants: any[] = [];
  loading = true;
  showAddForm = false;
  editingRestaurant: any = null;
  restaurantForm: any = {
    name: '',
    description: '',
    image: '',
    cuisine: '',
    address: '',
    phone: '',
    deliveryTime: 30,
    rating: 0,
    isActive: true
  };

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadRestaurants();
  }

  loadRestaurants() {
    this.loading = true;
    this.apiService.adminGetRestaurants().subscribe({
      next: (data) => {
        this.restaurants = data ? [...data] : [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  trackByRestaurantId(index: number, restaurant: any): any {
    return restaurant._id || restaurant.id || index;
  }

  saveRestaurant() {
    if (this.editingRestaurant) {
      this.apiService.adminUpdateRestaurant(this.editingRestaurant._id, this.restaurantForm).subscribe({
        next: () => {
          this.loadRestaurants();
          this.resetForm();
          this.toastService.success('Restaurant updated successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to update restaurant')
      });
    } else {
      this.apiService.adminCreateRestaurant(this.restaurantForm).subscribe({
        next: () => {
          this.loadRestaurants();
          this.resetForm();
          this.toastService.success('Restaurant created successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to create restaurant')
      });
    }
  }

  editRestaurant(restaurant: any) {
    this.editingRestaurant = restaurant;
    this.restaurantForm = { ...restaurant };
    this.showAddForm = true;
  }

  deleteRestaurant(id: string) {
    if (confirm('Are you sure you want to delete this restaurant?')) {
      this.apiService.adminDeleteRestaurant(id).subscribe({
        next: () => {
          this.loadRestaurants();
          this.toastService.success('Restaurant deleted successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to delete restaurant')
      });
    }
  }

  resetForm() {
    this.restaurantForm = {
      name: '',
      description: '',
      image: '',
      cuisine: '',
      address: '',
      phone: '',
      deliveryTime: 30,
      rating: 0,
      isActive: true
    };
    this.editingRestaurant = null;
    this.showAddForm = false;
  }
}
