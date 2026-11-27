import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PathologyTest {
  id: number;
  code: string;
  name: string;
  sampleType: string;
  normalRange: string;
  price: number;
}

export interface TestPayload {
  code: string;
  name: string;
  sampleType: string;
  normalRange: string;
  price: number;
}

export interface LabOrder {
  id: number;
  orderNumber: string;
  patientName: string;
  phone: string;
  testId: number;
  testName: string;
  testCode: string;
  orderDate: string;
  status: 'PENDING' | 'COMPLETED';
  resultValue: string | null;
  technicianNotes: string | null;
}

export interface OrderPayload {
  patientName: string;
  phone: string;
  testId: number;
  orderDate: string;
}

export interface ResultPayload {
  resultValue: string;
  technicianNotes: string;
}

@Injectable({ providedIn: 'root' })
export class PathologyApiService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  getTests(search = ''): Observable<PathologyTest[]> {
    let params = new HttpParams();
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<PathologyTest[]>(`${this.baseUrl}/tests`, { params });
  }

  createTest(payload: TestPayload): Observable<PathologyTest> {
    return this.http.post<PathologyTest>(`${this.baseUrl}/tests`, payload);
  }

  getTodayOrders(): Observable<LabOrder[]> {
    return this.http.get<LabOrder[]>(`${this.baseUrl}/orders/today`);
  }

  createOrder(payload: OrderPayload): Observable<LabOrder> {
    return this.http.post<LabOrder>(`${this.baseUrl}/orders`, payload);
  }

  enterResult(orderId: number, payload: ResultPayload): Observable<LabOrder> {
    return this.http.put<LabOrder>(`${this.baseUrl}/orders/${orderId}/result`, payload);
  }
}
