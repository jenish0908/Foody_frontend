import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-restaurants',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './restaurants.component.html',
  styleUrls: ['./restaurants.component.css']
})
export class RestaurantsComponent implements OnInit {
  restaurants: any[] = [];
  filteredRestaurants: any[] = [];
  loading = true;
  activeCategory = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadRestaurants();

    this.route.queryParams.subscribe(params => {
      this.activeCategory = params['category'] || '';
      this.applyFilter();
    });
  }

  loadRestaurants() {
    this.loading = true;
    this.apiService.getRestaurants().subscribe({
      next: (data) => {
        this.restaurants = data ? [...data] : [];
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading restaurants:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilter() {
    if (!this.activeCategory) {
      this.filteredRestaurants = [...this.restaurants];
    } else {
      this.filteredRestaurants = this.restaurants.filter(r =>
        (r.cuisine || '').toLowerCase().includes(this.activeCategory.toLowerCase())
      );
    }
    this.cdr.detectChanges();
  }

  trackByRestaurantId(index: number, restaurant: any): any {
    return restaurant._id || restaurant.id || index;
  }
}
