import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="admin-dashboard">
      <div class="admin-sidebar">
        <h2 class="admin-title">Admin Panel</h2>
        <nav class="admin-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
          <a routerLink="/admin/restaurants" routerLinkActive="active">Restaurants</a>
          <a routerLink="/admin/dishes" routerLinkActive="active">Dishes</a>
          <a routerLink="/admin/orders" routerLinkActive="active">Orders</a>
          <a routerLink="/admin/delivery-boys" routerLinkActive="active">Delivery Boys</a>
          <a routerLink="/admin/users" routerLinkActive="active">Users</a>
        </nav>
      </div>
      <div class="admin-content">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      display: flex;
      min-height: calc(100vh - 100px);
    }

    .admin-sidebar {
      width: 250px;
      background: linear-gradient(135deg, #2c3e50, #34495e);
      color: white;
      padding: 32px 0;
      position: sticky;
      top: 100px;
      height: fit-content;
    }

    .admin-title {
      font-size: 24px;
      padding: 0 24px;
      margin-bottom: 32px;
      font-family: 'Playfair Display', serif;
    }

    .admin-nav {
      display: flex;
      flex-direction: column;
    }

    .admin-nav a {
      padding: 16px 24px;
      color: white;
      text-decoration: none;
      transition: background 0.3s ease;
      border-left: 4px solid transparent;
    }

    .admin-nav a:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .admin-nav a.active {
      background: rgba(255, 107, 53, 0.2);
      border-left-color: #ff6b35;
    }

    .admin-content {
      flex: 1;
      padding: 40px;
      background: #f8f9fa;
    }

    @media (max-width: 768px) {
      .admin-dashboard {
        flex-direction: column;
      }

      .admin-sidebar {
        width: 100%;
        position: static;
      }

      .admin-nav {
        flex-direction: row;
        overflow-x: auto;
      }
    }
  `]
})
export class AdminDashboardComponent {}
