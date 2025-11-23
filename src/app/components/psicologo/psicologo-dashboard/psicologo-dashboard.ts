import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { RouterLink } from '@angular/router'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatButtonModule } from '@angular/material/button'; 

import { PsicologoDisponibilidadListComponent } from '../psicologo-disponibilidad-list/psicologo-disponibilidad-list';
import { PsicologoAsignacionListComponent } from '../psicologo-asignacion-list/psicologo-asignacion-list';
import { PsicologoCitaListComponent } from '../psicologo-cita-list/psicologo-cita-list';
import { PsicologoInformeListComponent } from '../psicologo-informe-list/psicologo-informe-list';


@Component({
  selector: 'app-psicologo-dashboard',
  standalone: true, 
  imports: [ 
    CommonModule,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    PsicologoDisponibilidadListComponent,
    PsicologoAsignacionListComponent,
    PsicologoCitaListComponent,
    PsicologoInformeListComponent
  ],
  templateUrl: './psicologo-dashboard.html',
  styleUrls: ['./psicologo-dashboard.css']
})
export class PsicologoDashboardComponent implements OnInit {

  activeTab: string = 'dashboard';

  constructor() { }

  ngOnInit(): void {
  }

  selectTab(tab: string): void {
    this.activeTab = tab;
  }
}
