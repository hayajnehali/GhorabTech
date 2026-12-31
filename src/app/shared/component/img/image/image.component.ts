import { Component, Input } from '@angular/core'; 
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../../environment/environment'; 
import { CommonModule } from '@angular/common';
@Component({
    selector: 'app-image',
    imports: [TranslateModule, CommonModule],
    templateUrl: './image.component.html'
})
export class ImageComponent {
  @Input('src') src?: string;
  @Input('flipImage') flipImage?: boolean=false;
  @Input('class') class: string="";
  @Input() alt: string | undefined = '';
  @Input('name') name: string = 'viewImage';
  @Input() width: number = 100; // نسبة مئوية
  @Input() height: number = 100; // نسبة مئوية
  @Input() loading: 'lazy' | 'eager' = 'lazy'; // eager لأول صورة ظاهرة بالصفحة
  url = environment.assetsUrl;
}
