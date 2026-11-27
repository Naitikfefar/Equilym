import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  LabOrder,
  PathologyApiService,
  PathologyTest
} from './pathology-api.service';

type Screen = 'tests' | 'orders' | 'results';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="#" (click)="setScreen('tests'); $event.preventDefault()">
          <span class="brand-mark">+</span>
          <span><strong>Clarity</strong><small>PATHOLOGY LAB</small></span>
        </a>
        <div class="topbar-right">
          <span class="today-chip">{{ today | date:'EEE, d MMM yyyy' }}</span>
          <span class="avatar">L</span>
          <span class="user-label">Lab staff</span>
        </div>
      </header>

      <div class="layout">
        <aside class="sidebar">
          <p class="nav-caption">WORKSPACE</p>
          <button class="nav-item" [class.active]="screen === 'tests'" (click)="setScreen('tests')">
            <span class="nav-icon">▦</span> Test master
          </button>
          <button class="nav-item" [class.active]="screen === 'orders'" (click)="setScreen('orders')">
            <span class="nav-icon">▤</span> Test orders
          </button>
          <button class="nav-item" [class.active]="screen === 'results'" (click)="setScreen('results')">
            <span class="nav-icon">✓</span> Result entry
          </button>
          <div class="sidebar-note">
            <span class="note-dot"></span>
            <div><strong>Lab workspace</strong><small>Pathology module</small></div>
          </div>
        </aside>

        <main class="content">
          <div class="page-heading">
            <div>
              <p class="eyebrow">PATHOLOGY / {{ screenLabel }}</p>
              <h1>{{ screenTitle }}</h1>
              <p class="subtitle">{{ screenDescription }}</p>
            </div>
            <div class="date-label"><span class="calendar-icon">▣</span> {{ today | date:'d MMM yyyy' }}</div>
          </div>

          <div *ngIf="message" class="notice" [class.error]="isError" role="status">
            <span>{{ isError ? '!' : '✓' }}</span>{{ message }}
            <button type="button" class="notice-close" (click)="message = ''" aria-label="Dismiss">×</button>
          </div>

          <ng-container [ngSwitch]="screen">
            <section *ngSwitchCase="'tests'" class="screen-grid">
              <article class="card form-card">
                <div class="card-heading">
                  <div><span class="section-kicker">CATALOGUE</span><h2>Add pathology test</h2></div>
                  <span class="heading-icon">＋</span>
                </div>
                <form #testForm="ngForm" (ngSubmit)="createTest(testForm)" class="form-layout">
                  <label>Test name
                    <input name="name" [(ngModel)]="testDraft.name" required maxlength="120" placeholder="e.g. Complete Blood Count">
                  </label>
                  <div class="two-col">
                    <label>Test code
                      <input name="code" [(ngModel)]="testDraft.code" required maxlength="30" placeholder="e.g. CBC">
                    </label>
                    <label>Sample type
                      <input name="sampleType" [(ngModel)]="testDraft.sampleType" required maxlength="80" placeholder="e.g. Whole blood">
                    </label>
                  </div>
                  <label>Normal range
                    <input name="normalRange" [(ngModel)]="testDraft.normalRange" required maxlength="160" placeholder="e.g. 4.0 - 11.0 x10⁹/L">
                  </label>
                  <label>Price
                    <div class="input-prefix"><span>₹</span><input name="price" type="number" min="0" step="0.01" [(ngModel)]="testDraft.price" required placeholder="0.00"></div>
                  </label>
                  <button class="primary-button" type="submit" [disabled]="testForm.invalid || saving">
                    {{ saving ? 'Saving…' : 'Save test' }} <span>→</span>
                  </button>
                </form>
              </article>

              <article class="card list-card">
                <div class="card-heading list-heading">
                  <div><span class="section-kicker">TEST CATALOGUE</span><h2>Available tests <span class="count">{{ tests.length }}</span></h2></div>
                  <div class="search-box">
                    <span>⌕</span>
                    <input aria-label="Search tests by name" placeholder="Search tests…" [(ngModel)]="testSearch" (ngModelChange)="searchTests()">
                  </div>
                </div>
                <div *ngIf="tests.length; else noTests" class="table-wrap">
                  <table>
                    <thead><tr><th>TEST</th><th>SAMPLE TYPE</th><th>NORMAL RANGE</th><th>PRICE</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let test of tests">
                        <td><span class="test-name">{{ test.name }}</span><small class="code-label">{{ test.code }}</small></td>
                        <td>{{ test.sampleType }}</td><td>{{ test.normalRange }}</td>
                        <td class="price">₹{{ test.price | number:'1.2-2' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <ng-template #noTests><div class="empty-state"><span>▦</span><strong>No tests found</strong><p>Add a test or adjust your search.</p></div></ng-template>
              </article>
            </section>

            <section *ngSwitchCase="'orders'" class="screen-grid">
              <article class="card form-card">
                <div class="card-heading">
                  <div><span class="section-kicker">NEW REQUEST</span><h2>Create test order</h2></div>
                  <span class="heading-icon">＋</span>
                </div>
                <form #orderForm="ngForm" (ngSubmit)="createOrder(orderForm)" class="form-layout">
                  <label>Patient name
                    <input name="patientName" [(ngModel)]="orderDraft.patientName" required maxlength="120" placeholder="Enter patient's full name">
                  </label>
                  <label>Phone number
                    <input name="phone" [(ngModel)]="orderDraft.phone" required minlength="7" maxlength="30" pattern="[0-9+() -]+" placeholder="Enter contact number">
                  </label>
                  <label>Pathology test
                    <select name="testId" [(ngModel)]="orderDraft.testId" required>
                      <option [ngValue]="null" disabled>Select a test</option>
                      <option *ngFor="let test of tests" [ngValue]="test.id">{{ test.name }} — ₹{{ test.price | number:'1.2-2' }}</option>
                    </select>
                    <small *ngIf="!tests.length" class="field-help">Add a pathology test in Test Master before creating an order.</small>
                  </label>
                  <label>Order date
                    <input name="orderDate" type="date" [(ngModel)]="orderDraft.orderDate" required>
                  </label>
                  <button class="primary-button" type="submit" [disabled]="orderForm.invalid || saving || !tests.length">
                    {{ saving ? 'Creating…' : 'Create order' }} <span>→</span>
                  </button>
                </form>
              </article>

              <article class="card list-card">
                <div class="card-heading list-heading">
                  <div><span class="section-kicker">DAILY REQUESTS</span><h2>Today's orders <span class="count">{{ orders.length }}</span></h2></div>
                  <span class="date-label small-date">{{ today | date:'d MMM yyyy' }}</span>
                </div>
                <div *ngIf="orders.length; else noOrders" class="table-wrap">
                  <table>
                    <thead><tr><th>ORDER / PATIENT</th><th>TEST</th><th>DATE</th><th>STATUS</th></tr></thead>
                    <tbody>
                      <tr *ngFor="let order of orders">
                        <td><span class="test-name">{{ order.patientName }}</span><small class="code-label">{{ order.orderNumber }}</small></td>
                        <td>{{ order.testName }}</td><td>{{ order.orderDate | date:'d MMM yyyy' }}</td>
                        <td><span class="status" [class.completed]="order.status === 'COMPLETED'">{{ order.status === 'COMPLETED' ? 'Completed' : 'Pending' }}</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <ng-template #noOrders><div class="empty-state"><span>▤</span><strong>No orders for today</strong><p>New test requests will appear here.</p></div></ng-template>
              </article>
            </section>

            <section *ngSwitchCase="'results'" class="results-layout">
              <article class="card list-card result-orders">
                <div class="card-heading">
                  <div><span class="section-kicker">TODAY'S WORKLIST</span><h2>Select an order</h2></div>
                  <span class="count">{{ orders.length }}</span>
                </div>
                <div *ngIf="orders.length; else noResultOrders" class="order-list">
                  <button class="order-select" *ngFor="let order of orders" [class.selected]="selectedOrder?.id === order.id" (click)="selectOrder(order)">
                    <span class="patient-avatar">{{ initials(order.patientName) }}</span>
                    <span class="order-main"><strong>{{ order.patientName }}</strong><small>{{ order.testName }} · {{ order.orderNumber }}</small></span>
                    <span class="status" [class.completed]="order.status === 'COMPLETED'">{{ order.status === 'COMPLETED' ? 'Done' : 'Pending' }}</span>
                  </button>
                </div>
                <ng-template #noResultOrders><div class="empty-state compact"><span>✓</span><strong>No orders available</strong><p>Orders for today show up here.</p></div></ng-template>
              </article>

              <article class="card result-card">
                <ng-container *ngIf="selectedOrder; else chooseOrder">
                  <div class="card-heading">
                    <div><span class="section-kicker">RESULT REPORT</span><h2>{{ selectedOrder.patientName }}</h2></div>
                    <span class="status" [class.completed]="selectedOrder.status === 'COMPLETED'">{{ selectedOrder.status === 'COMPLETED' ? 'Completed' : 'Awaiting result' }}</span>
                  </div>
                  <div class="order-summary">
                    <div><small>ORDER NUMBER</small><strong>{{ selectedOrder.orderNumber }}</strong></div>
                    <div><small>PATHOLOGY TEST</small><strong>{{ selectedOrder.testName }} ({{ selectedOrder.testCode }})</strong></div>
                    <div><small>NORMAL RANGE</small><strong>{{ selectedTest?.normalRange || '—' }}</strong></div>
                  </div>
                  <ng-container *ngIf="selectedOrder.status === 'COMPLETED'; else resultForm">
                    <div class="completed-result">
                      <span class="section-kicker">COMPLETED RESULT</span>
                      <p class="result-value">{{ selectedOrder.resultValue }}</p>
                      <div class="notes-block"><small>TECHNICIAN NOTES</small><p>{{ selectedOrder.technicianNotes || 'No notes added.' }}</p></div>
                      <div class="success-banner"><span>✓</span> Result entered and marked completed</div>
                    </div>
                  </ng-container>
                  <ng-template #resultForm>
                    <form #resultFormRef="ngForm" (ngSubmit)="saveResult(resultFormRef)" class="form-layout result-form">
                      <label>Test result value
                        <input name="resultValue" [(ngModel)]="resultDraft.resultValue" required maxlength="160" placeholder="Enter observed result">
                      </label>
                      <label>Technician notes <span class="optional">OPTIONAL</span>
                        <textarea name="technicianNotes" [(ngModel)]="resultDraft.technicianNotes" maxlength="1000" rows="4" placeholder="Add any relevant observations…"></textarea>
                      </label>
                      <button class="primary-button" type="submit" [disabled]="resultFormRef.invalid || saving">
                        {{ saving ? 'Saving…' : 'Save and complete result' }} <span>→</span>
                      </button>
                    </form>
                  </ng-template>
                </ng-container>
                <ng-template #chooseOrder>
                  <div class="empty-state large"><span>⌁</span><strong>Choose an order to begin</strong><p>Select a patient from today's worklist to enter or view the test result.</p></div>
                </ng-template>
              </article>
            </section>
          </ng-container>

          <footer class="footer"><span>Clarity Pathology</span><span>Laboratory workflow · {{ today | date:'yyyy' }}</span></footer>
        </main>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  screen: Screen = 'tests';
  readonly today = new Date();
  tests: PathologyTest[] = [];
  orders: LabOrder[] = [];
  testSearch = '';
  saving = false;
  message = '';
  isError = false;
  selectedOrder: LabOrder | null = null;
  testDraft = { code: '', name: '', sampleType: '', normalRange: '', price: null as number | null };
  orderDraft = { patientName: '', phone: '', testId: null as number | null, orderDate: this.localDate() };
  resultDraft = { resultValue: '', technicianNotes: '' };
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly api: PathologyApiService) {}

  ngOnInit(): void {
    this.loadTests();
    this.loadOrders();
  }

  get screenLabel(): string {
    return this.screen === 'tests' ? 'TEST MASTER' : this.screen === 'orders' ? 'TEST ORDERS' : 'RESULT ENTRY';
  }

  get screenTitle(): string {
    return this.screen === 'tests' ? 'Test master' : this.screen === 'orders' ? 'Test orders' : 'Result entry';
  }

  get screenDescription(): string {
    return this.screen === 'tests'
      ? 'Manage your laboratory test catalogue and pricing.'
      : this.screen === 'orders'
        ? 'Create patient lab requests and track today’s orders.'
        : 'Enter, complete, and review pathology test results.';
  }

  get selectedTest(): PathologyTest | undefined {
    return this.tests.find(test => test.id === this.selectedOrder?.testId);
  }

  setScreen(screen: Screen): void {
    this.screen = screen;
    this.clearMessage();
    if (screen === 'orders' || screen === 'results') {
      this.loadOrders();
    }
    if (screen === 'orders') {
      this.loadTests('');
    }
  }

  searchTests(): void {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    this.searchTimer = setTimeout(() => this.loadTests(), 250);
  }

  createTest(form: NgForm): void {
    if (form.valid !== true || this.testDraft.price === null) {
      return;
    }
    this.saving = true;
    this.api.createTest({ ...this.testDraft, price: Number(this.testDraft.price) }).subscribe({
      next: () => {
        this.saving = false;
        form.resetForm();
        this.testDraft = { code: '', name: '', sampleType: '', normalRange: '', price: null };
        this.showMessage('Pathology test added successfully.');
        this.loadTests();
      },
      error: error => this.handleError(error, 'Could not save the test.')
    });
  }

  createOrder(form: NgForm): void {
    if (form.valid !== true || this.orderDraft.testId === null) {
      return;
    }
    this.saving = true;
    this.api.createOrder({
      patientName: this.orderDraft.patientName,
      phone: this.orderDraft.phone,
      testId: this.orderDraft.testId,
      orderDate: this.orderDraft.orderDate
    }).subscribe({
      next: order => {
        this.saving = false;
        form.resetForm();
        this.orderDraft = { patientName: '', phone: '', testId: null, orderDate: this.localDate() };
        this.showMessage(`Order ${order.orderNumber} created successfully.`);
        this.loadOrders();
      },
      error: error => this.handleError(error, 'Could not create the order.')
    });
  }

  selectOrder(order: LabOrder): void {
    this.selectedOrder = order;
    this.resultDraft = {
      resultValue: order.resultValue ?? '',
      technicianNotes: order.technicianNotes ?? ''
    };
    this.clearMessage();
  }

  saveResult(form: NgForm): void {
    if (form.valid !== true || !this.selectedOrder) {
      return;
    }
    this.saving = true;
    this.api.enterResult(this.selectedOrder.id, this.resultDraft).subscribe({
      next: updatedOrder => {
        this.saving = false;
        this.selectedOrder = updatedOrder;
        this.orders = this.orders.map(order => order.id === updatedOrder.id ? updatedOrder : order);
        this.showMessage('Result saved and order marked completed.');
      },
      error: error => this.handleError(error, 'Could not save the result.')
    });
  }

  initials(name: string): string {
    return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase();
  }

  private loadTests(search = this.testSearch): void {
    this.api.getTests(search).subscribe({
      next: tests => this.tests = tests,
      error: error => this.handleError(error, 'Could not load pathology tests.')
    });
  }

  private loadOrders(): void {
    this.api.getTodayOrders().subscribe({
      next: orders => {
        this.orders = orders;
        if (this.selectedOrder) {
          this.selectedOrder = orders.find(order => order.id === this.selectedOrder?.id) ?? null;
        }
      },
      error: error => this.handleError(error, 'Could not load today’s orders.')
    });
  }

  private handleError(error: unknown, fallback: string): void {
    this.saving = false;
    const message = error instanceof HttpErrorResponse
      && typeof error.error === 'object'
      && error.error !== null
      && 'message' in error.error
      && typeof error.error.message === 'string'
      ? error.error.message
      : fallback;
    this.showMessage(message, true);
  }

  private showMessage(message: string, isError = false): void {
    this.message = message;
    this.isError = isError;
  }

  private clearMessage(): void {
    this.message = '';
    this.isError = false;
  }

  private localDate(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  }
}
