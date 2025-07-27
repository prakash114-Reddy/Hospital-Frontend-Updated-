import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  searchText = '';
  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any[]>('http://localhost:8080/api/contact').subscribe({
      next: (data) => {
        this.messages = data;
        this.filteredMessages = [...this.messages];
        this.updatePagination();
      },
      error: () => alert('❌ Failed to load messages.')
    });
  }

  filterMessages() {
    const text = this.searchText.toLowerCase();
    this.filteredMessages = this.messages.filter(msg =>
      `${msg.name} ${msg.email} ${msg.message} ${msg.submittedAt}`.toLowerCase().includes(text)
    );
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedMessages = this.filteredMessages.slice(start, start + this.pageSize);
    this.totalPages = Math.ceil(this.filteredMessages.length / this.pageSize);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }
}
