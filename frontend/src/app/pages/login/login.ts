import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  registerMode = false;
  fullName = '';
  email = '';
  password = '';
  error = '';

  toggle() {
    this.registerMode = !this.registerMode;
    this.error = '';
  }

  submit() {
    const request = this.registerMode
      ? this.auth.register(this.fullName.trim(), this.email.trim(), this.password)
      : this.auth.login(this.email.trim(), this.password);

    request.subscribe({
      next: () => this.router.navigateByUrl('/projects'),
      error: (e: Error) => (this.error = e.message)
    });
  }
}