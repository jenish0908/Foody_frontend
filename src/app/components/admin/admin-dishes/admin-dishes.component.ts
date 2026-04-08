import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-admin-dishes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dishes.component.html',
  styleUrls: ['./admin-dishes.component.css']
})
export class AdminDishesComponent implements OnInit {
  dishes: any[] = [];
  restaurants: any[] = [];
  loading = true;
  showAddForm = false;
  editingDish: any = null;
  dishForm: any = {
    restaurant: '',
    name: '',
    description: '',
    image: '',
    price: 0,
    category: '',
    isAvailable: true
  };

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadDishes();
    this.loadRestaurants();
  }

  loadDishes() {
    this.loading = true;
    this.apiService.adminGetDishes().subscribe({
      next: (data) => {
        this.dishes = data ? [...data] : [];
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

  trackByDishId(index: number, dish: any): any {
    return dish._id || dish.id || index;
  }

  loadRestaurants() {
    this.apiService.adminGetRestaurants().subscribe({
      next: (data) => {
        this.restaurants = data;
      },
      error: (err) => console.error(err)
    });
  }

  saveDish() {
    if (this.editingDish) {
      this.apiService.adminUpdateDish(this.editingDish._id, this.dishForm).subscribe({
        next: () => {
          this.loadDishes();
          this.resetForm();
          this.toastService.success('Dish updated successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to update dish')
      });
    } else {
      this.apiService.adminCreateDish(this.dishForm).subscribe({
        next: () => {
          this.loadDishes();
          this.resetForm();
          this.toastService.success('Dish created successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to create dish')
      });
    }
  }

  editDish(dish: any) {
    this.editingDish = dish;
    this.dishForm = {
      restaurant: dish.restaurant._id || dish.restaurant,
      name: dish.name,
      description: dish.description,
      image: dish.image || '',
      price: dish.price,
      category: dish.category,
      isAvailable: dish.isAvailable
    };
    this.showAddForm = true;
  }

  deleteDish(id: string) {
    if (confirm('Are you sure you want to delete this dish?')) {
      this.apiService.adminDeleteDish(id).subscribe({
        next: () => {
          this.loadDishes();
          this.toastService.success('Dish deleted successfully');
        },
        error: (err) => this.toastService.error(err.error?.message || 'Failed to delete dish')
      });
    }
  }

  resetForm() {
    this.dishForm = {
      restaurant: '',
      name: '',
      description: '',
      image: '',
      price: 0,
      category: '',
      isAvailable: true
    };
    this.editingDish = null;
    this.showAddForm = false;
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }
}
