import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;
  isAdmin = false;
  currentUser: any = null;
  cartItemCount = 0;
  activeCategory = '';

  categories = [
    { label: 'Chinese', value: 'chinese', icon: '🥡' },
    { label: 'Punjabi', value: 'punjabi', icon: '🍛' },
    { label: 'Pizza', value: 'pizza', icon: '🍕' },
    { label: 'Burgers', value: 'burgers', icon: '🍔' },
    { label: 'Drinks', value: 'drinks', icon: '🥤' },
    { label: 'Biryani', value: 'biryani', icon: '🍚' },
    { label: 'South Indian', value: 'south indian', icon: '🥘' },
    { label: 'Desserts', value: 'desserts', icon: '🍰' },
  ];

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = !!user;
      this.isAdmin = user?.role === 'admin';
    });

    // Track active category from URL
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe(() => {
      const url = this.router.url;
      const match = url.match(/[?&]category=([^&]+)/);
      this.activeCategory = match ? decodeURIComponent(match[1]) : '';
    });
  }

  navigateToCategory(category: string) {
    if (this.activeCategory === category) {
      // Clicking active category clears filter
      this.activeCategory = '';
      this.router.navigate(['/restaurants']);
    } else {
      this.activeCategory = category;
      this.router.navigate(['/restaurants'], { queryParams: { category } });
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
