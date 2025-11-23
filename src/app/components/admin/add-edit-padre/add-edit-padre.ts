import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../services/admin.service';
import { ADMINPadreDTO } from '../../../models/admin-padre.dto';

@Component({
  selector: 'app-add-edit-padre',
  standalone: false,
  templateUrl: './add-edit-padre.html',
  styleUrls: ['./add-edit-padre.css']
})
export class AddEditPadreComponent implements OnInit {

  addEditForm!: FormGroup;
  padreId: number | null = null;
  title: string = 'Nuevo Padre/Apoderado';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<AddEditPadreComponent>,
    // MAT_DIALOG_DATA inyecta los datos que pasamos al abrir (ej: el ID)
    @Inject(MAT_DIALOG_DATA) public data: { id: number | null }
  ) {
    this.padreId = data.id;
  }

  ngOnInit(): void {
    this.CargarFormulario();
    if (this.padreId) {
      this.title = 'Editar Padre/Apoderado';
      this.CargarDatosParaEditar();
    }
  }

  CargarFormulario(): void {
    this.addEditForm = this.fb.group({
      // No incluimos el ID ni fechaRegistro en el formulario, 
      // ya que son manejados por el backend.
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      dni: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
      tipoParentesco: ['', Validators.required]
    });
  }

  CargarDatosParaEditar(): void {
    this.adminService.getPadreById(this.padreId!).subscribe({
      next: (data: ADMINPadreDTO) => {
        // Usamos patchValue para llenar el formulario con los datos
        this.addEditForm.patchValue({
          nombre: data.nombre,
          apellido: data.apellido,
          dni: data.dni,
          email: data.email,
          telefono: data.telefono,
          tipoParentesco: data.tipoParentesco
        });
      },
      error: (err) => {
        this.snackBar.open('Error al cargar los datos del padre', 'OK', { duration: 3000 });
      }
    });
  }

  Grabar(): void {
    if (this.addEditForm.invalid) {
      return; // Si el formulario es inválido, no hacer nada
    }

    // Construimos el DTO desde el formulario
    const padreData: ADMINPadreDTO = {
      padreId: this.padreId || 0, // 0 si es nuevo, o el ID si es edición
      nombre: this.addEditForm.value.nombre,
      apellido: this.addEditForm.value.apellido,
      dni: this.addEditForm.value.dni,
      email: this.addEditForm.value.email,
      telefono: this.addEditForm.value.telefono,
      tipoParentesco: this.addEditForm.value.tipoParentesco,
      fechaRegistro: '' // El backend la maneja, la enviamos vacía
    };

    if (this.padreId) {
      // Modo EDITAR
      this.adminService.editPadre(this.padreId, padreData).subscribe({
        next: (data) => {
          this.snackBar.open('Padre actualizado con éxito', 'OK', { duration: 3000 });
          this.dialogRef.close(true); // Cerramos el diálogo y enviamos 'true'
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Error al actualizar';
          this.snackBar.open(`ERROR: ${errorMsg}`, 'OK', { duration: 5000 });
        }
      });
    } else {
      // Modo CREAR
      this.adminService.newPadre(padreData).subscribe({
        next: (data) => {
          this.snackBar.open('Padre creado con éxito', 'OK', { duration: 3000 });
          this.dialogRef.close(true); // Cerramos el diálogo y enviamos 'true'
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Error al crear';
          this.snackBar.open(`ERROR: ${errorMsg}`, 'OK', { duration: 5000 });
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false); // Cerramos el diálogo y enviamos 'false'
  }
}
