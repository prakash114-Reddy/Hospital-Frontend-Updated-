import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // ✅ Import Router

@Component({
  selector: 'app-view-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-messages.component.html'
})
export class ViewMessagesComponent implements OnInit {
  messages: any[] = [];
  filteredMessages: any[] = [];
  paginatedMessages: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;

  constructor(private http: HttpClient, private location: Location, private router: Router) {} // ✅ Inject Router

  ngOnInit(): void {
    this.loadMessages();
  }

  loadMessages(): void {
    this.http.get<any[]>('http://localhost:8080/api/contact').subscribe({
      next: (data) => {
        this.messages = data.reverse(); // Show latest first
        this.filteredMessages = [...this.messages];
        this.updatePagination();
      },
      error: () => alert('❌ Failed to load messages.')
    });
  }

  filterMessages(): void {
    const search = this.searchText.toLowerCase();
    this.filteredMessages = this.messages.filter(msg =>
      `${msg.name} ${msg.email} ${msg.message} ${msg.submittedAt}`.toLowerCase().includes(search)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedMessages = this.filteredMessages.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredMessages.length / this.pageSize);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  // 🔙 Back to previous
  goBack(): void {
    this.location.back();
  }

  // 🏠 Direct to home/dashboard
  goHome(): void {
    this.router.navigate(['/dashboard/patient']); // 🔁 Change this path if your dashboard route is different
  }
}
