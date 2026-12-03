
import { Component, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {

  paginaAtual = '';

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {

    this.atualizarPagina(this.router.url);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        console.log('Navegação detectada:', event.urlAfterRedirects);

        this.atualizarPagina(event.urlAfterRedirects);
        this.cdr.detectChanges();
      });

  }

  atualizarPagina(url: string) {
    this.paginaAtual = url.split('?')[0].split('#')[0];
  }
}
