import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth.service';
import { DTOUser } from '../../../models/dto-user';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  standalone: false,
  styleUrls: ['./register.component.css']
  
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  roles: string[] = ['ROLE_PADRE', 'ROLE_PSICOLOGO', 'ROLE_ADMIN'];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.CargarFormulario();
  }

  CargarFormulario(): void {
    this.registerForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      authorities: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  // Validador custom para que las contraseñas coincidan
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  Grabar(): void {
    if (this.registerForm.valid) {      
      // Creamos el DTOUser para enviar al backend
      const user: DTOUser = {
        username: this.registerForm.get('username')?.value,
        password: this.registerForm.get('password')?.value,
        authorities: this.registerForm.get('authorities')?.value
      };

      // Llamamos al servicio de registro
      this.authService.register(user).subscribe({
        next: (data: DTOUser) => {
          this.snackBar.open(`¡Usuario ${data.username} registrado con éxito!`, 'OK', { duration: 3000 });
          // Redirigimos al login
          this.router.navigate(['/login']);
        },
        error: (http_error: any) => {
          this.snackBar.open(`ERROR: ${http_error.error.message || 'No se pudo registrar'}`, 'OK', { duration: 5000 });
          console.log(http_error);
        }
      });
    } else {
      this.snackBar.open('Formulario inválido. Revise los campos.', 'OK', { duration: 3000 });
    }
  }
}