import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PadreService } from '../../../services/padre.service';
import { AdminService } from '../../../services/admin.service';
import { PADRECitaResponseDTO } from '../../../models/padre-cita-response.dto';
import { ADMINAsignacionDTO } from '../../../models/admin-asignacion.dto';
import { PADREEvaluacionPsicologoDTO } from '../../../models/padre-evaluacion-psicologo.dto';
import { AuthService } from '../../../services/auth.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-padre-evaluacion',
  standalone: false,
  templateUrl: './padre-evaluacion.html',
  styleUrls: ['./padre-evaluacion.css']
})
export class PadreEvaluacionComponent implements OnInit {

  evaluacionForm!: FormGroup;
  citasAtendidas: PADRECitaResponseDTO[] = [];
  asignacionesMap = new Map<number, ADMINAsignacionDTO>(); // Mapa para buscar rápido
  padreId: number;

  puntajes: number[] = [1, 2, 3, 4, 5];

  constructor(
    private fb: FormBuilder,
    private padreService: PadreService,
    private adminService: AdminService, // Lo usamos para obtener las asignaciones
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.padreId = this.authService.getUserId()!;
  }

  ngOnInit(): void {
    this.CargarFormulario();
    this.CargarDatos();
  }

  CargarFormulario(): void {
    this.evaluacionForm = this.fb.group({
      citaId: [null, Validators.required], // Usaremos la cita para obtener la asignación
      puntaje: [5, Validators.required],
      comentario: ['', Validators.required]
    });
  }

  CargarDatos(): void {
    // Cargamos el historial de citas y todas las asignaciones
    forkJoin({
      historial: this.padreService.getMiHistorialCitas(),
      asignaciones: this.adminService.getAllAsignaciones()
    }).subscribe({
      next: (data) => {
        // 1. Filtramos solo las citas finalizadas
        this.citasAtendidas = data.historial.filter(c => c.estado === 'Finalizada');
        
        // 2. Creamos un mapa de Asignaciones para buscar fácil
        data.asignaciones.forEach(a => this.asignacionesMap.set(a.asignacionId, a));
      },
      error: (err) => this.snackBar.open('Error al cargar datos para evaluación', 'OK')
    });
  }

  Grabar(): void {
    if (this.evaluacionForm.invalid) return;

    // 1. Encontrar la cita y la asignación
    const citaSeleccionada = this.citasAtendidas.find(c => c.citaId === this.evaluacionForm.value.citaId);
    if (!citaSeleccionada) {
      this.snackBar.open('Error: Cita no encontrada', 'OK');
      return;
    }

    const asignacion = this.asignacionesMap.get(citaSeleccionada.asignacionId);
    if (!asignacion) {
      this.snackBar.open('Error: Asignación no encontrada para esa cita', 'OK');
      return;
    }

    const psicologoId = asignacion.psicologoId;

    // 2. Crear el DTO
    const evaluacionData: PADREEvaluacionPsicologoDTO = {
      evaluacionId: 0, // El backend lo genera
      padreId: this.padreId,
      psicologoId: psicologoId,
      puntaje: this.evaluacionForm.value.puntaje,
      comentario: this.evaluacionForm.value.comentario,
      fechaEvaluacion: new Date().toISOString() // Fecha actual
    };

    // 3. Enviar al servicio
    this.padreService.evaluarPsicologo(psicologoId, evaluacionData).subscribe({
      next: (data) => {
        this.snackBar.open('¡Evaluación enviada con éxito!', 'OK', { duration: 3000 });
        this.evaluacionForm.reset({ puntaje: 5 }); // Reseteamos el formulario
      },
      error: (err) => this.snackBar.open(`ERROR: ${err.error?.message || 'No se pudo enviar la evaluación'}`, 'OK')
    });
  }
}
