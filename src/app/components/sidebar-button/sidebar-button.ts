import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: 'app-sidebar-button',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar-button.html',
  styleUrl: './sidebar-button.css',
})
export class SidebarButton {

  nome = input.required<string>();
  icone = input.required<string>();
  rota = input.required<string>();
}
