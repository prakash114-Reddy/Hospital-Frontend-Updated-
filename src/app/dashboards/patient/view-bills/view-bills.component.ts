import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // ✅ Added for Home navigation

declare var Razorpay: any;

interface BillDto {
  billId: number;
  testCharge: number;
  medicineCharge: number;
  totalAmount: number;
  billingDate: string;
  appointmentId: number;
  paymentStatus?: string;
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
  paginatedBills: BillDto[] = [];
  isLoading = true;

  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;

  constructor(
    private http: HttpClient,
    private location: Location,
    private router: Router // ✅ Injected router
  ) {}

  ngOnInit(): void {
    this.loadBills();
  }

  loadBills(): void {
    const token = localStorage.getItem('token');
    const headers = token
      ? new HttpHeaders().set('Authorization', `Bearer ${token}`)
      : undefined;

    this.http
      .get<{ statuscode: number; message: string; data: BillDto[] }>(
        'http://localhost:8081/api/bills/patient',
        { headers }
      )
      .subscribe({
        next: (res) => {
          this.bills = res?.data ?? [];
          this.bills.forEach((bill) => {
            if (!bill.paymentStatus) bill.paymentStatus = 'PENDING';
          });
          this.applySearch();
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
          console.error('❌ Error fetching bills:', err);
          alert('❌ Failed to load bills. Please try again.');
        },
      });
  }

  applySearch(): void {
    const term = this.searchText.toLowerCase();
    this.filteredBills = this.bills.filter((bill) =>
      bill.appointmentId.toString().includes(term)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredBills.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedBills = this.filteredBills.slice(start, end);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  payBill(bill: BillDto): void {
    const token = localStorage.getItem('token');
    const headers = token
      ? { headers: new HttpHeaders().set('Authorization', `Bearer ${token}`) }
      : undefined;

    this.http
      .post<{ id: string; amount: number }>(
        `http://localhost:8081/api/payment/create-order?amount=${bill.totalAmount}`,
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
      .get('http://localhost:8081/api/payment/key', { responseType: 'text' })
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
      .put(`http://localhost:8081/api/bills/${billId}/pay`, {}, headers)
      .subscribe({
        next: () => console.log(`Bill ${billId} marked as PAID`),
        error: (err) => console.error(`Error marking bill ${billId} as PAID:`, err),
      });
  }

  // ✅ Back button logic
  goBack(): void {
    this.location.back();
  }

  // ✅ Home button logic
  goHome(): void {
    this.router.navigate(['/dashboard/patient']);
  }
}
