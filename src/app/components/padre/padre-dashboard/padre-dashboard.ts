import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-padre-dashboard',
  standalone: false,
  templateUrl: './padre-dashboard.html',
  styleUrls: ['./padre-dashboard.css']
})
export class PadreDashboardComponent implements OnInit {

  activeTab: string = 'inicio';

  constructor() { }

  ngOnInit(): void {
  }

  selectTab(tab: string): void {
    this.activeTab = tab;
  }
}