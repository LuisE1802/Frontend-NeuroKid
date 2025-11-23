import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { PsicologoService } from '../../../services/psicologo.service';
import { AdminService } from '../../../services/admin.service'; 
import { AuthService } from '../../../services/auth.service';
import { PSICOLOGOInformeDTO } from '../../../models/psicologo-informe.dto';
import { ADMINAsignacionDTO } from '../../../models/admin-asignacion.dto';
import { AddInformeComponent } from '../add-informe/add-informe'; 

@Component({
  selector: 'app-psicologo-informe-list',
  standalone: true, 
  imports: [ 
    CommonModule,
    FormsModule,
    MatTableModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './psicologo-informe-list.html',
  styleUrls: ['./psicologo-informe-list.css']
})
export class PsicologoInformeListComponent implements OnInit {

  displayedColumns: string[] = ['titulo', 'fechaCreacion', 'calificacionEficacia', 'actions'];
  dsInformes = new MatTableDataSource<PSICOLOGOInformeDTO>();

  misAsignaciones: ADMINAsignacionDTO[] = [];
  asignacionSeleccionadaId: number | null = null;
  psicologoId: number;

  constructor(
    private psicologoService: PsicologoService,
    private adminService: AdminService, // Usamos AdminService para obtener todas las asignaciones
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.psicologoId = this.authService.getUserId()!;
  }

  ngOnInit(): void {
    this.CargarAsignaciones();
  }

  CargarAsignaciones(): void {
    this.adminService.getAllAsignaciones().subscribe({
      next: (data) => {
        this.misAsignaciones = data.filter(a => a.psicologoId === this.psicologoId && a.estado === 'Activa');
        // Si hay asignaciones, seleccionamos la primera por defecto
        if (this.misAsignaciones.length > 0) {
          this.asignacionSeleccionadaId = this.misAsignaciones[0].asignacionId;
          this.CargarInformes();
        }
      },
      error: (err) => this.snackBar.open('Error al cargar asignaciones', 'OK')
    });
  }

  onAsignacionChange(): void {
    this.CargarInformes();
  }

  CargarInformes(): void {
    if (!this.asignacionSeleccionadaId) {
      this.dsInformes = new MatTableDataSource<PSICOLOGOInformeDTO>([]);
      return;
    }

    this.psicologoService.getInformesPorAsignacion(this.asignacionSeleccionadaId).subscribe({
      next: (data) => {
        this.dsInformes = new MatTableDataSource(data);
      },
      error: (err) => {
        this.dsInformes = new MatTableDataSource<PSICOLOGOInformeDTO>([]);
        this.snackBar.open(`Error al cargar informes: ${err.error?.message || 'Error'}`, 'OK');
      }
    });
  }

  openAddDialog(): void {
    if (!this.asignacionSeleccionadaId) {
      this.snackBar.open('Debe seleccionar una asignaci贸n primero', 'OK');
      return;
    }

    const dialogRef = this.dialog.open(AddInformeComponent, {
      width: '600px',
      data: { asignacionId: this.asignacionSeleccionadaId } // Pasamos el ID de la asignacion
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarInformes(); // Recargamos la lista
      }
    });
  }
}
