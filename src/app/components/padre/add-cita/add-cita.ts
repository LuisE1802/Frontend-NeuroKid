import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PadreService } from '../../../services/padre.service';
import { AuthService } from '../../../services/auth.service';
import { PADRECitaRequestDTO } from '../../../models/padre-cita-request.dto';
import { AdminService } from '../../../services/admin.service';
import { ADMINAsignacionDTO } from '../../../models/admin-asignacion.dto';

@Component({
  selector: 'app-add-cita',
  standalone: false,
  templateUrl: './add-cita.html',
  styleUrls: ['./add-cita.css']
})
export class AddCitaComponent implements OnInit {

  addCitaForm!: FormGroup;
  title: string = 'Solicitar Nueva Cita';
  misAsignaciones: ADMINAsignacionDTO[] = [];
  padreId: number;

  constructor(
    private fb: FormBuilder,
    private padreService: PadreService,
    private adminService: AdminService, // Necesario para obtener las asignaciones
    private authService: AuthService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<AddCitaComponent>
  ) {
    this.padreId = this.authService.getUserId()!;
  }

  ngOnInit(): void {
    this.CargarFormulario();
    this.CargarAsignaciones();
  }

  CargarFormulario(): void {
    this.addCitaForm = this.fb.group({
      asignacionId: [null, Validators.required],
      fecha: ['', Validators.required],
      horaInicio: ['', Validators.required],
      horaFin: ['', Validators.required],
      motivo: ['', Validators.required]
    });
  }

  // Cargamos TODAS las asignaciones y las filtramos por el ID del padre logueado
  CargarAsignaciones(): void {
    this.adminService.getAllAsignaciones().subscribe({
      next: (data) => {
        this.misAsignaciones = data.filter(a => a.padreId === this.padreId && a.estado === 'Activa');
      },
      error: (err) => this.snackBar.open('Error al cargar asignaciones', 'OK')
    });
  }

  Grabar(): void {
    if (this.addCitaForm.invalid) return;

    const citaData: PADRECitaRequestDTO = {
      asignacionId: this.addCitaForm.value.asignacionId,
      fecha: new Date(this.addCitaForm.value.fecha).toISOString(),
      horaInicio: this.addCitaForm.value.horaInicio,
      horaFin: this.addCitaForm.value.horaFin,
      motivo: this.addCitaForm.value.motivo,
      estado: 'Pendiente' // El estado inicial siempre es Pendiente
    };

    this.padreService.solicitarCita(citaData).subscribe({
      next: (data) => {
        this.snackBar.open('Cita solicitada con éxito. Esperando confirmación.', 'OK', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'Error al solicitar cita'}`, 'OK')
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
