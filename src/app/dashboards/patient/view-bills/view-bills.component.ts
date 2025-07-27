import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare var Razorpay: any; // Razorpay declaration

interface BillDto {
  billId: number;
  testCharge: number;
  medicineCharge: number;
  totalAmount: number;
  billingDate: string;
  appointmentId: number;
  paymentStatus?: string; // Added for payment column
}

@Component({
  selector: 'app-view-bills',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-bills.component.html',
})
export class ViewBillsComponent implements OnInit {
  bills: BillDto[] = [];
  filteredBills: BillDto[] = [];
  isLoading = true;

  // Search and Pagination
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  pages: number[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadBills();
  }

  // Load all bills of logged-in patient
  loadBills(): void {
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders().set('Authorization', `Bearer ${token}`)
      : undefined;

    this.http
      .get<{ statuscode: number; message: string; data: BillDto[] }>(
        'http://localhost:8080/api/bills/patient',
        { headers }
      )
      .subscribe({
        next: (res) => {
          this.bills = res?.data ?? [];
          this.bills.forEach((bill) => {
            if (!bill.paymentStatus) bill.paymentStatus = 'PENDING';
          });
          this.applyFilters();
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          console.error('❌ Error fetching bills:', err);
          alert('❌ Failed to load bills. Please try again.');
        },
      });
  }

  // Apply search and pagination
  applyFilters(): void {
    this.filteredBills = this.bills.filter(
      (bill) =>
        !this.searchText ||
        bill.appointmentId.toString().includes(this.searchText)
    );
    this.totalPages = Math.ceil(this.filteredBills.length / this.pageSize);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages || 1;
    }
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Razorpay Payment Integration
  payBill(bill: BillDto): void {
    const token = localStorage.getItem('token');
    const headers = token
      ? { headers: new HttpHeaders().set('Authorization', `Bearer ${token}`) }
      : undefined;

    this.http
      .post<{ id: string; amount: number }>(
        `http://localhost:8080/api/payment/create-order?amount=${bill.totalAmount}`,
        {},
        headers
      )
      .subscribe({
        next: (order) => this.openRazorpay(order, bill),
        error: (err) => {
          console.error('Error creating Razorpay order:', err);
          alert('Failed to start payment');
        },
      });
  }

  openRazorpay(order: any, bill: BillDto): void {
    this.http
      .get('http://localhost:8080/api/payment/key', { responseType: 'text' })
      .subscribe((key: string) => {
        const options = {
          key: key,
          amount: order.amount,
          currency: 'INR',
          name: 'Hospital Management',
          description: `Payment for Bill ID ${bill.billId}`,
          order_id: order.id,
          handler: (response: any) => {
            alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`);
            bill.paymentStatus = 'PAID';
            this.markBillAsPaid(bill.billId);
          },
          prefill: {
            name: 'Patient',
            email: 'test@example.com',
            contact: '9353998772'
          },
          theme: { color: '#3399cc' },
          modal: {
            ondismiss: function () {
              alert('Payment cancelled');
            }
          }
        };
        const rzp = new Razorpay(options);
        rzp.open();
      });
  }

  markBillAsPaid(billId: number): void {
    const token = localStorage.getItem('token');
    const headers = token
      ? { headers: new HttpHeaders().set('Authorization', `Bearer ${token}`) }
      : undefined;

    this.http
      .put(`http://localhost:8080/api/bills/${billId}/pay`, {}, headers)
      .subscribe({
        next: () => console.log(`Bill ${billId} marked as PAID`),
        error: (err) => console.error(`Error marking bill ${billId} as PAID:`, err),
      });
  }
}
