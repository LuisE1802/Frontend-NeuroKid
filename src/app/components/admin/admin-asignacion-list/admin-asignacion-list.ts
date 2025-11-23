import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../services/admin.service';
import { ADMINAsignacionDTO } from '../../../models/admin-asignacion.dto';
import { AddEditAsignacionComponent } from '../add-edit-asignacion/add-edit-asignacion';
import { ConfirmationDeleteComponent } from '../../shared/confirmation-delete/confirmation-delete';

@Component({
  selector: 'app-admin-asignacion-list',
  standalone: false,
  templateUrl: './admin-asignacion-list.html',
  styleUrls: ['./admin-asignacion-list.css']
})
export class AdminAsignacionListComponent implements OnInit {

  displayedColumns: string[] = ['padre', 'menor', 'psicologo', 'fechaAsignacion', 'estado', 'actions'];
  dsAsignaciones = new MatTableDataSource<ADMINAsignacionDTO>();

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarLista();
  }

  CargarLista(): void {
    this.adminService.getAllAsignaciones().subscribe({
      next: (data: ADMINAsignacionDTO[]) => {
        this.dsAsignaciones = new MatTableDataSource(data);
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

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AddEditAsignacionComponent, {
      width: '500px',
      data: { id: null } // Modo CREAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista();
      }
    });
  }

  openEditDialog(asignacion: ADMINAsignacionDTO): void {
    const dialogRef = this.dialog.open(AddEditAsignacionComponent, {
      width: '500px',
      data: { id: asignacion.asignacionId } // Modo EDITAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista();
      }
    });
  }

  deleteAsignacion(asignacion: ADMINAsignacionDTO): void {
    const dialogRef = this.dialog.open(ConfirmationDeleteComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.deleteAsignacion(asignacion.asignacionId).subscribe({
          next: () => {
            this.snackBar.open('Asignación eliminada correctamente', 'OK', { duration: 3000 });
            this.CargarLista();
          },
          error: (err) => {
            const errorMsg = err.error?.message || 'Error al eliminar';
            this.snackBar.open(`ERROR: ${errorMsg}`, 'OK', { duration: 5000 });
          }
        });
      }
    });
  }
}
