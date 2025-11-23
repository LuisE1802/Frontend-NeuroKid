import { Component, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog'; 
import { MatSnackBar } from '@angular/material/snack-bar';
import { PsicologoService } from '../../../services/psicologo.service';
import { PSICOLOGOCitaResponseDTO } from '../../../models/psicologo-cita-response.dto';
import { AtenderCitaComponent } from '../atender-cita/atender-cita';
import { DetalleCitaComponent } from '../../padre/detalle-cita/detalle-cita'; 

// Módulos para la plantilla
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs'; 

@Component({
  selector: 'app-psicologo-cita-list',
  standalone: true,
  imports: [ 
    CommonModule,
    MatTableModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
  ],
  templateUrl: './psicologo-cita-list.html',
  styleUrls: ['./psicologo-cita-list.css']
})
export class PsicologoCitaListComponent implements OnInit {

  displayedColumns: string[] = ['fechaHora', 'menor', 'padre', 'motivo', 'estado', 'actions'];
  dsProximas = new MatTableDataSource<PSICOLOGOCitaResponseDTO>();
  dsHistorial = new MatTableDataSource<PSICOLOGOCitaResponseDTO>();

  constructor(
    private psicologoService: PsicologoService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarListas();
  }

  CargarListas(): void {
    // Cargar próximas citas
    this.psicologoService.getMisProximasCitas().subscribe({
      next: (data) => this.dsProximas = new MatTableDataSource(data),
      error: (err) => console.error("Error al cargar próximas citas:", err)
    });

    // Cargar historial de citas
    this.psicologoService.getMiHistorialCitas().subscribe({
      next: (data) => this.dsHistorial = new MatTableDataSource(data),
      error: (err) => console.error("Error al cargar historial de citas:", err)
    });
  }
  
  cambiarEstado(cita: PSICOLOGOCitaResponseDTO, nuevoEstado: 'Confirmada' | 'Rechazada'): void {
    this.psicologoService.cambiarEstadoCita(cita.citaId, nuevoEstado).subscribe({
      next: () => {
        this.snackBar.open(`Cita ${nuevoEstado.toLowerCase()}`, 'OK', { duration: 3000 });
        this.CargarListas();
      },
      error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'Error al cambiar estado'}`, 'OK')
    });
  }

  openAtenderDialog(cita: PSICOLOGOCitaResponseDTO): void {
    const dialogRef = this.dialog.open(AtenderCitaComponent, {
      width: '600px',
      data: { cita: cita }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.CargarListas();
    });
  }
  
  openDetailsDialog(cita: PSICOLOGOCitaResponseDTO): void {
    this.dialog.open(DetalleCitaComponent, {
      width: '600px',
      data: cita 
    });
  }
}
