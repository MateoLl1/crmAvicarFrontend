import { Company } from '../../../core/interfaces/company.interfaces';
import { CompanyService } from '../../services/company.service';
import { ImageUploadService } from './../../../core/services/image/image-upload.service';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'shared-company-logo',
  templateUrl: './company-logo.component.html'
})
export class CompanyLogoComponent {
  selectedFile?: File;
  logoUrl: string = '';
  company?: Company;
  private imageService = inject(ImageUploadService);
  private companyService = inject(CompanyService);

  ngOnInit() {
    // obtener empresa actual (siempre que haya login)
    this.companyService.getCompany().subscribe({
      next: (company) => (this.company = company),
      error: (err) => console.error('Error al obtener company', err),
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  async uploadAndSaveLogo() {
    if (!this.selectedFile || !this.company?.id) return;

    // 1. Subir imagen a ImgBB
    (await this.imageService.uploadImage(this.selectedFile)).subscribe({
      next: (url: string) => {
        this.logoUrl = url;

        // 2. Actualizar la empresa con la nueva URL
        this.companyService
          .updateCompany(this.company!.id!, { logo: this.logoUrl })
          .subscribe({
            next: (updated) => {
              console.log('Empresa actualizada con logo:', updated);
              this.company = updated; // refrescamos
            },
            error: (err) => console.error('Error actualizando company', err),
          });
      },
      error: (err) => console.error('Error subiendo logo a ImgBB', err),
    });
  }
}
