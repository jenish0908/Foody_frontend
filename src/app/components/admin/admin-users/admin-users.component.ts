import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-users">
      <h1 class="page-title">Manage Users</h1>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="users-list" *ngIf="!loading && users && users.length > 0">
        <div class="user-card card" *ngFor="let user of users; trackBy: trackByUserId">
          <div class="user-info">
            <h3>{{ user.name }}</h3>
            <p class="user-email">{{ user.email }}</p>
            <div class="user-meta">
              <span class="role-badge" [ngClass]="'role-' + user.role">
                {{ user.role }}
              </span>
              <span class="user-date">Joined: {{ formatDate(user.createdAt) }}</span>
            </div>
            <div class="user-details" *ngIf="user.address || user.phone">
              <p *ngIf="user.address"><strong>Address:</strong> {{ user.address }}</p>
              <p *ngIf="user.phone"><strong>Phone:</strong> {{ user.phone }}</p>
            </div>
          </div>
          <div class="user-actions">
            <select 
              class="form-control role-select"
              [value]="user.role"
              (change)="updateRole(user._id, $event)"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button class="btn btn-danger" (click)="deleteUser(user._id)">Delete</button>
          </div>
        </div>

        <div class="empty-state" *ngIf="users.length === 0">
          <p>No users found.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-users {
      max-width: 1200px;
    }

    .page-title {
      font-size: 36px;
      margin-bottom: 32px;
      font-family: 'Playfair Display', serif;
      color: #2c3e50;
    }

    .users-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .user-card {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 24px;
    }

    .user-info {
      flex: 1;
    }

    .user-info h3 {
      font-size: 24px;
      margin-bottom: 8px;
      font-family: 'Playfair Display', serif;
    }

    .user-email {
      color: #666;
      margin-bottom: 12px;
    }

    .user-meta {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-bottom: 12px;
    }

    .role-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .role-user {
      background: #d1ecf1;
      color: #0c5460;
    }

    .role-admin {
      background: #fff3cd;
      color: #856404;
    }

    .user-date {
      color: #999;
      font-size: 14px;
    }

    .user-details {
      margin-top: 12px;
      color: #666;
      font-size: 14px;
    }

    .user-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 200px;
    }

    .role-select {
      padding: 8px 12px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }
  `]
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  loading = true;

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.apiService.adminGetUsers().subscribe({
      next: (data) => {
        this.users = data ? [...data] : [];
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

  trackByUserId(index: number, user: any): any {
    return user._id || user.id || index;
  }

  updateRole(userId: string, event: any) {
    const role = event.target.value;
    this.apiService.adminUpdateUser(userId, { role }).subscribe({
      next: () => {
        this.loadUsers();
        this.toastService.success('User role updated successfully');
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to update user role');
        this.loadUsers();
      }
    });
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.apiService.adminDeleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
          this.toastService.success('User deleted successfully');
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Failed to delete user');
        }
      });
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
