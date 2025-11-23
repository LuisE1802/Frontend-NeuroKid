import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../services/admin.service';
import { ADMINPadreDTO } from '../../../models/admin-padre.dto';
import { AddEditPadreComponent } from '../add-edit-padre/add-edit-padre';
import { ConfirmationDeleteComponent } from '../../shared/confirmation-delete/confirmation-delete';

@Component({
  selector: 'app-admin-padre-list',
  standalone: false,
  templateUrl: './admin-padre-list.html',
  styleUrls: ['./admin-padre-list.css']
})
export class AdminPadreListComponent implements OnInit {

  displayedColumns: string[] = ['nombre', 'dni', 'email', 'telefono', 'tipoParentesco', 'actions'];
  dsPadres = new MatTableDataSource<ADMINPadreDTO>();

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarLista();
  }

  CargarLista(): void {
    this.adminService.getAllPadres().subscribe({
      next: (data: ADMINPadreDTO[]) => {
        this.dsPadres = new MatTableDataSource(data);
      },
      error: (err) => {
        console.error("Error al cargar padres:", err);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dsPadres.filter = filterValue.trim().toLowerCase();
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AddEditPadreComponent, {
      width: '500px',
      data: { id: null } // Enviamos 'id: null' para modo CREAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista(); // Recargar la lista si se creó un padre
      }
    });
  }

  openEditDialog(padre: ADMINPadreDTO): void {
    const dialogRef = this.dialog.open(AddEditPadreComponent, {
      width: '500px',
      data: { id: padre.padreId } // Enviamos el ID para modo EDITAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista(); // Recargar la lista si se editó
      }
    });
  }

  deletePadre(padre: ADMINPadreDTO): void {
    const dialogRef = this.dialog.open(ConfirmationDeleteComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // El usuario confirmó la eliminación
        this.adminService.deletePadre(padre.padreId).subscribe({
          next: () => {
            this.snackBar.open('Padre eliminado correctamente', 'OK', { duration: 3000 });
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
