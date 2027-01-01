import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductResult } from '@models/product';
import { TranslateModule } from '@ngx-translate/core';
import { discountPercent, isSoldOut } from '@shared/helpers/product-price.helper';
import { ImageComponent } from '../img/image/image.component';
import { ProductPriceComponent } from '../product-price/product-price.component';

/** كرت المنتج الوحيد في المتجر: الرئيسية، الأقسام، البحث، والمنتجات المشابهة */
@Component({
  selector: 'app-store-product-card',
  imports: [RouterLink, TranslateModule, ImageComponent, ProductPriceComponent],
  templateUrl: './store-product-card.component.html',
})
export class StoreProductCardComponent {
  product = input.required<ProductResult>();
  /** رابط مختلف عن صفحة المنتج العامة، مثل الرابط داخل القسم */
  link = input<string[]>();

  target = computed(
    () =>
      this.link() ?? ['/user/category/view-product', this.product().id ?? ''],
  );
  image = computed(() => this.product().productImages?.[0]?.guidName);
  soldOut = computed(() => isSoldOut(this.product()));
  discount = computed(() => discountPercent(this.product().variants));
}
