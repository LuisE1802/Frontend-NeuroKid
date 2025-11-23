import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../services/admin.service';
import { ADMINPsicologoDTO } from '../../../models/admin-psicologo.dto';
import { AddEditPsicologoComponent } from '../add-edit-psicologo/add-edit-psicologo';
import { ConfirmationDeleteComponent } from '../../shared/confirmation-delete/confirmation-delete';

@Component({
  selector: 'app-admin-psicologo-list',
  standalone: false,
  templateUrl: './admin-psicologo-list.html',
  styleUrls: ['./admin-psicologo-list.css']
})
export class AdminPsicologoListComponent implements OnInit {

  displayedColumns: string[] = ['nombre', 'especialidad', 'email', 'telefono', 'actions'];
  dsPsicologos = new MatTableDataSource<ADMINPsicologoDTO>();

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarLista();
  }

  CargarLista(): void {
    this.adminService.getAllPsicologos().subscribe({
      next: (data: ADMINPsicologoDTO[]) => {
        this.dsPsicologos = new MatTableDataSource(data);
      },
      error: (err) => {
        console.error("Error al cargar psicólogos:", err);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dsPsicologos.filter = filterValue.trim().toLowerCase();
  }

  openEditDialog(psicologo: ADMINPsicologoDTO): void {
    const dialogRef = this.dialog.open(AddEditPsicologoComponent, {
      width: '500px',
      data: { id: psicologo.psicologoId } // Enviamos el ID para modo EDITAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista(); // Recargar la lista si se editó
      }
    });
  }

  deletePsicologo(psicologo: ADMINPsicologoDTO): void {
    const dialogRef = this.dialog.open(ConfirmationDeleteComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // El usuario confirmó la eliminación
        this.adminService.deletePsicologo(psicologo.psicologoId).subscribe({
          next: () => {
            this.snackBar.open('Psicólogo eliminado correctamente', 'OK', { duration: 3000 });
            this.CargarLista(); // Recargar la lista
          },
          error: (err) => {
            const errorMsg = err.error?.message || 'Error al eliminar el elemento';
            this.snackBar.open(`ERROR: ${errorMsg}`, 'OK', { duration: 5000 });
          }
        });
      }
    });
  }
}
