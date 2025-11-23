import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
import { PADREMenorDTO } from '../models/padre-menor.dto';
import { PADRECitaRequestDTO } from '../models/padre-cita-request.dto';
import { PADRECitaResponseDTO } from '../models/padre-cita-response.dto';
import { PADREInformeDTO } from '../models/padre-informe.dto';
import { PADREEvaluacionPsicologoDTO } from '../models/padre-evaluacion-psicologo.dto';
import { ADMINRecursoEducativoDTO } from '../models/admin-recurso-educativo.dto';
import { PADREFavoritoDTO } from '../models/padre-favorito.dto';
import { ADMINPadreDTO } from '../models/admin-padre.dto';

@Injectable({
  providedIn: 'root'
})
export class PadreService {

  ruta_servidor: string = "http://localhost:8080/api/padres";

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getPadreId(): number | null {
    return this.authService.getUserId();
  }

  // --- GESTIÓN DE PERFIL ---
  getMiPerfil(): Observable<ADMINPadreDTO> {
    const id = this.getPadreId();
    return this.http.get<ADMINPadreDTO>(`${this.ruta_servidor}/${id}/perfil`);
  }
  editMiPerfil(data: ADMINPadreDTO): Observable<ADMINPadreDTO> {
    const id = this.getPadreId();
    return this.http.put<ADMINPadreDTO>(`${this.ruta_servidor}/${id}/perfil`, data);
  }

  // --- GESTIÓN DE MENORES ---
  getMisMenores(): Observable<PADREMenorDTO[]> {
    const id = this.getPadreId();
    return this.http.get<PADREMenorDTO[]>(`${this.ruta_servidor}/${id}/menores`);
  }
  newMenor(data: PADREMenorDTO): Observable<PADREMenorDTO> {
    const id = this.getPadreId();
    data.padreId = id!; 
    return this.http.post<PADREMenorDTO>(`${this.ruta_servidor}/${id}/menores`, data);
  }
  editMenor(menorId: number, data: PADREMenorDTO): Observable<PADREMenorDTO> {
    const id = this.getPadreId();
    return this.http.put<PADREMenorDTO>(`${this.ruta_servidor}/${id}/menores/${menorId}`, data);
  }
  deleteMenor(menorId: number): Observable<any> {
    const id = this.getPadreId();
    return this.http.delete<any>(`${this.ruta_servidor}/${id}/menores/${menorId}`);
  }

  // --- GESTIÓN DE CITAS ---
  getMisProximasCitas(): Observable<PADRECitaResponseDTO[]> {
    const id = this.getPadreId();
    return this.http.get<PADRECitaResponseDTO[]>(`${this.ruta_servidor}/${id}/citas/proximas`);
  }
  getMiHistorialCitas(): Observable<PADRECitaResponseDTO[]> {
    const id = this.getPadreId();
    return this.http.get<PADRECitaResponseDTO[]>(`${this.ruta_servidor}/${id}/citas/historial`);
  } 
  solicitarCita(data: PADRECitaRequestDTO): Observable<PADRECitaResponseDTO> {
    const id = this.getPadreId();
    return this.http.post<PADRECitaResponseDTO>(`${this.ruta_servidor}/${id}/citas/solicitar`, data);
  }
  cancelarCita(citaId: number): Observable<PADRECitaResponseDTO> {
    const id = this.getPadreId();
    return this.http.delete<PADRECitaResponseDTO>(`${this.ruta_servidor}/${id}/citas/${citaId}`);
  }

  // --- GESTIÓN DE PROGRESO Y EVALUACIONES ---
  getInformesDeMenor(menorId: number): Observable<PADREInformeDTO[]> {
    const id = this.getPadreId();
    return this.http.get<PADREInformeDTO[]>(`${this.ruta_servidor}/${id}/menores/${menorId}/informes`);
  }
  evaluarPsicologo(psicologoId: number, data: PADREEvaluacionPsicologoDTO): Observable<PADREEvaluacionPsicologoDTO> {
    const id = this.getPadreId();
    data.padreId = id!; 
    return this.http.post<PADREEvaluacionPsicologoDTO>(`${this.ruta_servidor}/${id}/psicologos/${psicologoId}/evaluar`, data);
  }

  // --- GESTIÓN DE RECURSOS Y FAVORITOS ---
  buscarRecursos(termino: string): Observable<ADMINRecursoEducativoDTO[]> {
    const id = this.getPadreId();
    return this.http.get<ADMINRecursoEducativoDTO[]>(`${this.ruta_servidor}/${id}/recursos/buscar?termino=${termino}`);
  }
  getMisFavoritos(): Observable<ADMINRecursoEducativoDTO[]> {
    const id = this.getPadreId();
    return this.http.get<ADMINRecursoEducativoDTO[]>(`${this.ruta_servidor}/${id}/recursos/favoritos`);
  }
  marcarFavorito(recursoId: number): Observable<PADREFavoritoDTO> {
    const id = this.getPadreId();
    return this.http.post<PADREFavoritoDTO>(`${this.ruta_servidor}/${id}/recursos/${recursoId}/favorito`, {});
  }
  desmarcarFavorito(recursoId: number): Observable<any> {
    const id = this.getPadreId();
    return this.http.delete<any>(`${this.ruta_servidor}/${id}/recursos/${recursoId}/favorito`);
}
}