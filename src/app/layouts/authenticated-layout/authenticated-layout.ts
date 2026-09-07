import { Component } from '@angular/core';
import { RouterOutlet } from "@angular/router";
import { Header } from "../../components/header/header";
import { Sidebar } from "../../components/sidebar/sidebar";

@Component({
  selector: 'app-authenticated-layout',
  imports: [RouterOutlet, Header, Sidebar],
  templateUrl: './authenticated-layout.html',
  styleUrl: './authenticated-layout.css',
})
export class AuthenticatedLayout {}
