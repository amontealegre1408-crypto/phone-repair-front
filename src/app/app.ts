import {Component, inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {UserNavbar} from './layout/user/user-navbar/user-navbar';
import {UserSidebar} from './layout/user/user-sidebar/user-sidebar';
import {AuthStateService} from '@features/auth/services/auth-state.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UserNavbar, UserSidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('phone-repair-front');

  private authState = inject(AuthStateService);
  isAuthenticated = this.authState.isAuthenticated; // signal
}
