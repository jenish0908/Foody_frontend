import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  // Restaurant endpoints
  getRestaurants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/restaurants`, {
      headers: this.getHeaders()
    });
  }

  getRestaurant(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/restaurants/${id}`, {
      headers: this.getHeaders()
    });
  }

  getRestaurantDishes(restaurantId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/restaurants/${restaurantId}/dishes`, {
      headers: this.getHeaders()
    });
  }

  // Dish endpoints
  getDishes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/dishes`, {
      headers: this.getHeaders()
    });
  }

  // Cart endpoints
  getCart(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/cart`, {
      headers: this.getHeaders()
    });
  }

  addToCart(dishId: string, quantity: number = 1): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/user/cart/add`, {
      dishId,
      quantity
    }, {
      headers: this.getHeaders()
    });
  }

  updateCartItem(itemId: string, quantity: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/user/cart/update/${itemId}`, {
      quantity
    }, {
      headers: this.getHeaders()
    });
  }

  removeFromCart(itemId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/user/cart/remove/${itemId}`, {
      headers: this.getHeaders()
    });
  }

  clearCart(): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/user/cart/clear`, {
      headers: this.getHeaders()
    });
  }

  // Order endpoints
  getOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user/orders`, {
      headers: this.getHeaders()
    });
  }

  getOrder(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user/orders/${id}`, {
      headers: this.getHeaders()
    });
  }

  createOrder(deliveryAddress: string, orderNote: string = '', contactPhone: string = ''): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/user/orders`, {
      deliveryAddress,
      orderNote,
      contactPhone
    }, {
      headers: this.getHeaders()
    });
  }

  // Admin endpoints
  adminGetRestaurants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/restaurants`, {
      headers: this.getHeaders()
    });
  }

  adminCreateRestaurant(restaurant: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/restaurants`, restaurant, {
      headers: this.getHeaders()
    });
  }

  adminUpdateRestaurant(id: string, restaurant: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/restaurants/${id}`, restaurant, {
      headers: this.getHeaders()
    });
  }

  adminDeleteRestaurant(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/restaurants/${id}`, {
      headers: this.getHeaders()
    });
  }

  adminGetDishes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/dishes`, {
      headers: this.getHeaders()
    });
  }

  adminCreateDish(dish: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/dishes`, dish, {
      headers: this.getHeaders()
    });
  }

  adminUpdateDish(id: string, dish: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/dishes/${id}`, dish, {
      headers: this.getHeaders()
    });
  }

  adminDeleteDish(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/dishes/${id}`, {
      headers: this.getHeaders()
    });
  }

  adminGetOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/orders`, {
      headers: this.getHeaders()
    });
  }

  adminUpdateOrderStatus(id: string, status: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/orders/${id}/status`, {
      status
    }, {
      headers: this.getHeaders()
    });
  }

  adminUpdateDeliveryPerson(id: string, deliveryBoyId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/orders/${id}/delivery-person`, {
      deliveryBoyId
    }, {
      headers: this.getHeaders()
    });
  }

  // Delivery boy endpoints
  adminGetDeliveryBoys(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/delivery-boys`, {
      headers: this.getHeaders()
    });
  }

  adminGetAvailableDeliveryBoys(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/delivery-boys/available`, {
      headers: this.getHeaders()
    });
  }

  adminCreateDeliveryBoy(data: { name: string; phone: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/delivery-boys`, data, {
      headers: this.getHeaders()
    });
  }

  adminUpdateDeliveryBoy(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/delivery-boys/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  adminDeleteDeliveryBoy(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/delivery-boys/${id}`, {
      headers: this.getHeaders()
    });
  }

  adminGetUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/users`, {
      headers: this.getHeaders()
    });
  }

  adminUpdateUser(id: string, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/users/${id}`, user, {
      headers: this.getHeaders()
    });
  }

  adminDeleteUser(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  adminGetAnalytics(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/analytics`, {
      headers: this.getHeaders()
    });
  }
}
