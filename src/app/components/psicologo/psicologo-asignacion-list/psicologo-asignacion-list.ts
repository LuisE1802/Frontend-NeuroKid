import { Component, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table'; // <-- Importar MatTableModule
import { AdminService } from '../../../services/admin.service';
import { AuthService } from '../../../services/auth.service';
import { ADMINAsignacionDTO } from '../../../models/admin-asignacion.dto';
import { forkJoin } from 'rxjs';

import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

// Interfaz local para enriquecer los datos
export interface AsignacionEnriquecida extends ADMINAsignacionDTO {
  nombrePadre: string;
}

@Component({
  selector: 'app-psicologo-asignacion-list',
  standalone: true, 
  imports: [ 
    CommonModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './psicologo-asignacion-list.html',
  styleUrls: ['./psicologo-asignacion-list.css']
})
export class PsicologoAsignacionListComponent implements OnInit {

  displayedColumns: string[] = ['padre', 'menor', 'fechaAsignacion', 'estado'];
  dsAsignaciones = new MatTableDataSource<AsignacionEnriquecida>();
  psicologoId: number;

  constructor(
    private adminService: AdminService, // Usamos AdminService para obtener la data
    private authService: AuthService
  ) {
    this.psicologoId = this.authService.getUserId()!;
  }

  ngOnInit(): void {
    this.CargarLista();
  }

  CargarLista(): void {
    // Cargamos Asignaciones y Padres al mismo tiempo
    forkJoin({
      asignaciones: this.adminService.getAllAsignaciones(),
      padres: this.adminService.getAllPadres()
    }).subscribe({
      next: (data) => {
        // Creamos un Mapa de Padres para buscar nombres rápido
        const padreMap = new Map<number, string>();
        data.padres.forEach(p => padreMap.set(p.padreId, `${p.nombre} ${p.apellido}`));

        // Filtramos las asignaciones del psicólogo actual y enriquecemos los datos
        const misAsignaciones = data.asignaciones
          .filter(a => a.psicologoId === this.psicologoId)
          .map(a => ({
            ...a,
            // Buscamos el nombre del padre en el Mapa
            nombrePadre: padreMap.get(a.padreId) || `ID ${a.padreId}`
          }));

        this.dsAsignaciones = new MatTableDataSource(misAsignaciones);
      },
      error: (err) => {
        console.error("Error al cargar asignaciones:", err);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dsAsignaciones.filter = filterValue.trim().toLowerCase();
  }
}