import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PadreService } from '../../../services/padre.service';
import { PADREMenorDTO } from '../../../models/padre-menor.dto';
import { AddEditMenorComponent } from '../add-edit-menor/add-edit-menor';
import { ConfirmationDeleteComponent } from '../../shared/confirmation-delete/confirmation-delete';

@Component({
  selector: 'app-padre-menor-list',
  standalone: false,
  templateUrl: './padre-menor-list.html',
  styleUrls: ['./padre-menor-list.css']
})
export class PadreMenorListComponent implements OnInit {

  displayedColumns: string[] = ['nombre', 'fechaNacimiento', 'actions'];
  dsMenores = new MatTableDataSource<PADREMenorDTO>();

  constructor(
    private padreService: PadreService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarLista();
  }

  CargarLista(): void {
    // getMisMenores() ya sabe qué padre está logueado gracias al AuthService
    this.padreService.getMisMenores().subscribe({
      next: (data: PADREMenorDTO[]) => {
        this.dsMenores = new MatTableDataSource(data);
      },
      error: (err) => {
        console.error("Error al cargar menores:", err);
        this.snackBar.open(`Error al cargar menores: ${err.error?.message || 'Error de servidor'}`, 'OK');
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dsMenores.filter = filterValue.trim().toLowerCase();
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AddEditMenorComponent, {
      width: '500px',
      data: { id: null } // Modo CREAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista();
      }
    });
  }

  openEditDialog(menor: PADREMenorDTO): void {
    const dialogRef = this.dialog.open(AddEditMenorComponent, {
      width: '500px',
      data: { id: menor.menorId } // Modo EDITAR
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.CargarLista();
      }
    });
  }

  deleteMenor(menor: PADREMenorDTO): void {
    const dialogRef = this.dialog.open(ConfirmationDeleteComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.padreService.deleteMenor(menor.menorId!).subscribe({
          next: () => {
            this.snackBar.open('Menor eliminado correctamente', 'OK', { duration: 3000 });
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
