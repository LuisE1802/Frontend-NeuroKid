import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

// 1. Define la interfaz que especifica qué datos recibirá el diálogo
export interface ConfirmDialogData {
  title: string;
  message: string;
}

@Component({
  selector: 'app-confirmation-delete',
  standalone: true, 
  imports: [
    CommonModule,
    MatDialogModule, 
    MatButtonModule  
  ],
  templateUrl: './confirmation-delete.html',
  styleUrls: ['./confirmation-delete.css']
})
export class ConfirmationDeleteComponent {

  // 2. Inyecta la referencia del diálogo y los DATOS
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData //
  ) { }

  // 3. Métodos para cerrar el diálogo
  onConfirm(): void {
    this.dialogRef.close(true); // Cierra y devuelve 'true' (confirmó)
  }

  onCancel(): void {
    this.dialogRef.close(false); // Cierra y devuelve 'false' (canceló)
  }
}