import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms'; 
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog'; 
import { MatSnackBar } from '@angular/material/snack-bar';
import { PsicologoService } from '../../../services/psicologo.service';
import { AuthService } from '../../../services/auth.service';
import { PSICOLOGODisponibilidadDTO } from '../../../models/psicologo-disponibilidad.dto';

import { CommonModule } from '@angular/common'; 
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-add-edit-disponibilidad',
  standalone: true,
  imports: [ 
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './add-edit-disponibilidad.html',
  styleUrls: ['./add-edit-disponibilidad.css']
})
export class AddEditDisponibilidadComponent implements OnInit {

  addEditForm!: FormGroup;
  title: string = 'Añadir/Editar Franja Horaria';
  psicologoId: number;
  diasSemana: string[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'];
  dataToEdit: PSICOLOGODisponibilidadDTO | null = null;

  constructor(
    private fb: FormBuilder,
    private psicologoService: PsicologoService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<AddEditDisponibilidadComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { data: PSICOLOGODisponibilidadDTO | null } // Recibimos el objeto
  ) {
    this.psicologoId = this.authService.getUserId()!;
    if (data && data.data) {
      this.dataToEdit = data.data;
    }
  }

  ngOnInit(): void {
    this.CargarFormulario();
  }

  CargarFormulario(): void {
    this.addEditForm = this.fb.group({
      diaSemana: [this.dataToEdit?.diaSemana || null, Validators.required],
      horaInicio: [this.dataToEdit?.horaInicio || '', Validators.required],
      horaFin: [this.dataToEdit?.horaFin || '', Validators.required]
    });
  }

  Grabar(): void {
    if (this.addEditForm.invalid) {
      this.addEditForm.markAllAsTouched(); // Para mostrar errores
      return;
    }

    const disponibilidadData: PSICOLOGODisponibilidadDTO = {
      // El backend identifica por (PsicologoID + DiaSemana)
      disponibilidadId: this.dataToEdit?.disponibilidadId || undefined,
      psicologoId: this.psicologoId,
      diaSemana: this.addEditForm.value.diaSemana,
      horaInicio: this.addEditForm.value.horaInicio,
      horaFin: this.addEditForm.value.horaFin
    };

    // El backend usa el mismo endpoint para crear o actualizar
    this.psicologoService.newDisponibilidad(disponibilidadData).subscribe({
      next: (data) => {
        this.snackBar.open('Disponibilidad guardada con éxito', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'Error al guardar'}`, 'OK')
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}