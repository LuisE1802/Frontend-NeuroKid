import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../services/admin.service';
import { ADMINPsicologoDTO } from '../../../models/admin-psicologo.dto';

@Component({
  selector: 'app-add-edit-psicologo',
  standalone: false,
  templateUrl: './add-edit-psicologo.html',
  styleUrls: ['./add-edit-psicologo.css']
})
export class AddEditPsicologoComponent implements OnInit {

  addEditForm!: FormGroup;
  psicologoId: number | null = null;
  title: string = 'Editar Psicólogo';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<AddEditPsicologoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { id: number | null }
  ) {
    this.psicologoId = data.id;
  }

  ngOnInit(): void {
    this.CargarFormulario();
    if (this.psicologoId) {
      this.CargarDatosParaEditar();
    } else {
      // Si no hay ID, cerramos. Este modal solo es para editar.
      this.snackBar.open('Error: No se proporcionó ID del psicólogo', 'OK', { duration: 3000 });
      this.dialogRef.close(false);
    }
  }

  CargarFormulario(): void {
    this.addEditForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      dni: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.required],
      especialidad: ['', Validators.required]
    });
  }

  CargarDatosParaEditar(): void {
    this.adminService.getPsicologoById(this.psicologoId!).subscribe({
      next: (data: ADMINPsicologoDTO) => {
        this.addEditForm.patchValue({
          nombre: data.nombre,
          apellido: data.apellido,
          dni: data.dni,
          email: data.email,
          telefono: data.telefono,
          especialidad: data.especialidad
        });
      },
      error: (err) => {
        this.snackBar.open('Error al cargar los datos del psicólogo', 'OK', { duration: 3000 });
      }
    });
  }

  Grabar(): void {
    if (this.addEditForm.invalid) {
      return; 
    }

    const psicologoData: ADMINPsicologoDTO = {
      psicologoId: this.psicologoId!,
      nombre: this.addEditForm.value.nombre,
      apellido: this.addEditForm.value.apellido,
      dni: this.addEditForm.value.dni,
      email: this.addEditForm.value.email,
      telefono: this.addEditForm.value.telefono,
      especialidad: this.addEditForm.value.especialidad,
      FechaRegistro: '' // El backend no debe actualizar esto
    };

    // Modo EDITAR
    this.adminService.editPsicologo(this.psicologoId!, psicologoData).subscribe({
      next: (data) => {
        this.snackBar.open('Psicólogo actualizado con éxito', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        const errorMsg = err.error?.message || 'Error al actualizar';
        this.snackBar.open(`ERROR: ${errorMsg}`, 'OK', { duration: 5000 });
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}