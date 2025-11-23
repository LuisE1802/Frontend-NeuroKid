import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog'; 
import { PADRECitaResponseDTO } from '../../../models/padre-cita-response.dto';

import { CommonModule } from '@angular/common'; 
import { MatButtonModule } from '@angular/material/button'; 

@Component({
  selector: 'app-detalle-cita',
  standalone: true,
  imports: [ 
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ],
  templateUrl: './detalle-cita.html',
  styleUrls: ['./detalle-cita.css']
})
export class DetalleCitaComponent {
  
  // Recibimos la cita completa desde el componente de lista
  constructor(
    public dialogRef: MatDialogRef<DetalleCitaComponent>,
    @Inject(MAT_DIALOG_DATA) public cita: PADRECitaResponseDTO
  ) { }

  onCancel(): void {
    this.dialogRef.close();
  }
}
