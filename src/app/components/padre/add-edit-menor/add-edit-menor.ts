import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PadreService } from '../../../services/padre.service';
import { AuthService } from '../../../services/auth.service';
import { PADREMenorDTO } from '../../../models/padre-menor.dto';

@Component({
  selector: 'app-add-edit-menor',
  standalone: false,
  templateUrl: './add-edit-menor.html',
  styleUrls: ['./add-edit-menor.css']
})
export class AddEditMenorComponent implements OnInit {

  addEditForm!: FormGroup;
  menorId: number | null = null;
  padreId: number;
  title: string = 'Registrar Menor';

  constructor(
    private fb: FormBuilder,
    private padreService: PadreService,
    private authService: AuthService, // Para obtener el ID del padre
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<AddEditMenorComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { id: number | null }
  ) {
    this.menorId = data.id;
    this.padreId = this.authService.getUserId()!;
  }

  ngOnInit(): void {
    this.CargarFormulario();
    if (this.menorId) {
      this.title = 'Editar Menor';
      this.CargarDatosParaEditar();
    }
  }

  CargarFormulario(): void {
    this.addEditForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      fechaNacimiento: ['', Validators.required]
    });
  }

  CargarDatosParaEditar(): void {
    // getMisMenores() filtra por padre, así que es seguro
    this.padreService.getMisMenores().subscribe({
      next: (menores) => {
        const menor = menores.find(m => m.menorId === this.menorId);
        if (menor) {
          this.addEditForm.patchValue({
            nombre: menor.nombre,
            apellido: menor.apellido,
            // Convertimos el string de fecha para el input date
            fechaNacimiento: new Date(menor.fechaNacimiento).toISOString().split('T')[0]
          });
        }
      },
      error: (err) => this.snackBar.open('Error al cargar datos del menor', 'OK')
    });
  }

  Grabar(): void {
    if (this.addEditForm.invalid) return;

    const menorData: PADREMenorDTO = {
      menorId: this.menorId || undefined,
      padreId: this.padreId, // El ID del padre logueado
      nombre: this.addEditForm.value.nombre,
      apellido: this.addEditForm.value.apellido,
      fechaNacimiento: this.addEditForm.value.fechaNacimiento
    };

    if (this.menorId) {
      // Modo EDITAR
      this.padreService.editMenor(this.menorId, menorData).subscribe({
        next: (data) => {
          this.snackBar.open('Menor actualizado con éxito', 'OK', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'Error al actualizar'}`, 'OK')
      });
    } else {
      // Modo CREAR
      this.padreService.newMenor(menorData).subscribe({
        next: (data) => {
          this.snackBar.open('Menor registrado con éxito', 'OK', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'Error al crear'}`, 'OK')
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
