
import { Component, inject, DOCUMENT } from '@angular/core';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { Slider, SliderFilter, sliderResult } from '@models/slider';
import { environment } from '@shared/environment/environment';
import { SliderService } from '@shared/services/slider.service';
 
@Component({
    selector: 'app-slider-home',
    templateUrl: './slider-home.component.html',
    styleUrl: './slider-home.component.scss',
    standalone: false
})
export class SliderHomeComponent extends BaseListComponent<
  Slider,
  sliderResult,
  SliderFilter
> { 
 
  assetsUrl=environment.assetsUrl
  flipImage=localStorage.getItem(environment.language_KEY)==='ar';
  constructor(readonly sliderService: SliderService) {
    super(sliderService, SliderFilter); 
  }
  protected document = inject(DOCUMENT); 
  currentIndex = 1;

  shopNow(): void {
    this.document
      .querySelector('app-product-collection-section')
      ?.scrollIntoView({ block: 'start' });
  }

  onSlideChange(event: Event) {
    const swiperEl = event.target as any;
    if (swiperEl?.swiper) {
      this.currentIndex = swiperEl.swiper.activeIndex + 1;
    }
  }

}
