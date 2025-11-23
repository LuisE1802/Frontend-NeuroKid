import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth.service';
import { DTOToken } from '../../../models/dto-token';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: false,
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    // 1. Cargar el formulario
    this.CargarFormulario();
  }

  CargarFormulario(): void {
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  
  //Método para manejar el inicio de sesión
   
  Grabar(): void {
    if (this.loginForm.valid) {
      const username = this.loginForm.get('username')?.value;
      const password = this.loginForm.get('password')?.value;

      // 2. Llamar al servicio de autenticación
      this.authService.login({ username, password }).subscribe({
        next: (data: DTOToken) => {
          
          // 3. Mostrar SnackBar de éxito
          this.snackBar.open('¡Inicio de sesión exitoso!', 'OK', { duration: 3000 });
          
          // 4. Redirigir al dashboard correcto según el ROL
          if (data.authorities.includes('ROLE_ADMIN')) {
            this.router.navigate(['/admin']);
          } else if (data.authorities.includes('ROLE_PSICOLOGO')) {
            this.router.navigate(['/psicologo']);
          } else if (data.authorities.includes('ROLE_PADRE')) {
            this.router.navigate(['/padre']);
          } else {
            this.router.navigate(['/']); // Ruta por defecto
          }
        },
        error: (http_error: any) => {
          // 5. Mostrar SnackBar de error
          this.snackBar.open(`ERROR: ${http_error.error.message || 'Credenciales incorrectas'}`, 'OK', { duration: 5000 });
          console.log(http_error);
        }
      });
    }
  }
}