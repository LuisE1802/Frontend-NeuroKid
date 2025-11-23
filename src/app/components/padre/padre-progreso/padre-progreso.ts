import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table'; // <-- Importar MatTableModule
import { MatSnackBar } from '@angular/material/snack-bar';
import { PadreService } from '../../../services/padre.service';
import { PADREMenorDTO } from '../../../models/padre-menor.dto';
import { PADREInformeDTO } from '../../../models/padre-informe.dto';
import Chart from 'chart.js/auto'; // Importamos Chart.js

// Módulos necesarios para el HTML
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Para el <select>
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';


@Component({
  selector: 'app-padre-progreso',
  standalone: true, 
  imports: [ 
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,  
    MatButtonModule 
  ],
  templateUrl: './padre-progreso.html',
  styleUrls: ['./padre-progreso.css']
})
export class PadreProgresoComponent implements OnInit, AfterViewInit {

  
  @ViewChild('chartEmocional') chartEmocionalRef!: ElementRef;
  @ViewChild('chartCognitivo') chartCognitivoRef!: ElementRef;
  
  misMenores: PADREMenorDTO[] = [];
  menorSeleccionadoId: number | null = null;

  displayedColumns: string[] = ['mes', 'anio', 'resumen', 'actions'];
  dsInformes = new MatTableDataSource<PADREInformeDTO>();

  private chartEmocional: Chart | undefined;
  private chartCognitivo: Chart | undefined;

  constructor(
    private padreService: PadreService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarMenores();
  }

  ngAfterViewInit(): void {
    this.inicializarGraficos();
  }

  CargarMenores(): void {
    this.padreService.getMisMenores().subscribe({
      next: (data) => {
        this.misMenores = data;
        // Si hay menores, seleccionamos el primero por defecto
        if (data.length > 0) {
          this.menorSeleccionadoId = data[0].menorId!;
          this.CargarInformes();
        }
      },
      error: (err) => this.snackBar.open('Error al cargar la lista de menores', 'OK')
    });
  }

  onMenorChange(): void {
    this.CargarInformes();
  }

  CargarInformes(): void {
    if (!this.menorSeleccionadoId) return;

    this.padreService.getInformesDeMenor(this.menorSeleccionadoId).subscribe({
      next: (data) => {
        this.dsInformes = new MatTableDataSource(data);
      },
      error: (err) => {
        this.dsInformes = new MatTableDataSource<PADREInformeDTO>([]); 
        this.snackBar.open(`Error al cargar informes: ${err.error?.message || 'Error'}`, 'OK');
      }
    });
  }


  inicializarGraficos(): void {
    const baseMensual = {
      labels: ["Ene", "Feb", "Mar", "Abr", "May", "Jun"],
      emocional: [65, 59, 70, 71, 76, 80],
      cognitivo: [55, 60, 65, 68, 72, 75]
    };

    if (this.chartEmocionalRef) { // Asegurarse que la referencia exista
      this.chartEmocional = new Chart(this.chartEmocionalRef.nativeElement, {
        type: "line",
        data: { 
          labels: baseMensual.labels, 
          datasets: [{ 
            label: "Regulación emocional", 
            data: baseMensual.emocional, 
            borderColor: "#5E81F4", 
            backgroundColor: "rgba(94,129,244,.12)", 
            tension: .3, 
            fill: true 
          }] 
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: false, min: 50, max: 100 } } }
      });
    }

    if (this.chartCognitivoRef) { // Asegurarse que la referencia exista
      this.chartCognitivo = new Chart(this.chartCognitivoRef.nativeElement, {
        type: "line",
        data: { 
          labels: baseMensual.labels, 
          datasets: [{ 
            label: "Desarrollo cognitivo", 
            data: baseMensual.cognitivo, 
            borderColor: "#FF7AC6", 
            backgroundColor: "rgba(255,122,198,.12)", 
            tension: .3, 
            fill: true 
          }] 
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: false, min: 50, max: 100 } } }
      });
    }
  }
}
