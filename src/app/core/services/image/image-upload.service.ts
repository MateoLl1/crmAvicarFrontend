import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environments } from '../../../environments/environment.development';
import { ImgdbInterfaces } from '../../interfaces/imgdb.interfaces';

@Injectable({
  providedIn: 'root'
})
export class ImageUploadService {
  private apiUrl = environments.imgDbAPIURL;
  private apiKey = environments.imgDbKey;
  constructor(private http: HttpClient) {}

  private toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  }

  /**
   * Sube una imagen a ImgBB y devuelve SOLO la URL final
   */
  async uploadImage(file: File): Promise<Observable<string>> {
    const base64Image = await this.toBase64(file);

    const formData = new FormData();
    formData.append('key', this.apiKey);
    formData.append('image', base64Image);

    return this.http.post<ImgdbInterfaces>(this.apiUrl, formData).pipe(
      map((res: ImgdbInterfaces) => res.data.url)
    );
  }
}
