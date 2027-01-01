import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from '@core/base/base-component';
import { phoneNumber } from '@core/model/social.config';
import { CartItem } from '@models/cart-item';
import { ProductFilter, ProductResult } from '@models/product';
import { ProductImage } from '@models/Images';
import { ProductVariantResult } from '@models/product-variant';
import { CartService } from '@shared/services/cart.service';
import { ProductService } from '@shared/services/product.service';
import { RecentProductsService } from '@shared/services/recent-products.service';
import { SpinnerService } from '@shared/services/spinner.service';
import { EMPTY, switchMap } from 'rxjs';

const SIMILAR_PRODUCTS_COUNT = 4;

@Component({
  selector: 'app-product-view',
  templateUrl: './product-view.component.html',
  styleUrl: './product-view.component.scss',
  standalone: false,
})
export class ProductViewComponent extends BaseComponent implements OnInit {
  product: ProductResult = new ProductResult();
  cartService = inject(CartService);
  spinnerService = inject(SpinnerService);
  private recentProducts = inject(RecentProductsService);
  selectedVariant: ProductVariantResult | null = null;
  item: CartItem = new CartItem();
  id: string | null = null;
  currentRating = 0;
  stars = [1, 2, 3, 4, 5];
  attributeGroups: AttributeGroup[] = [];
  selectedByGroup: Map<string, string> = new Map();
  similarProducts: ProductResult[] = [];
  activeImage = 0;
  lightboxOpen = false;

  @ViewChild('gallery') gallery?: ElementRef;
  @ViewChild('lightbox') lightbox!: ElementRef<HTMLDialogElement>;

  constructor(readonly productService: ProductService) {
    super();
  }

  ngOnInit(): void {
    // الانتقال من منتج لمنتج مشابه يبقي نفس الكومبوننت، فنتابع تغيّر الرابط
    this.subscribe(
      this.activatedRoute.paramMap
        .pipe(
          switchMap((params) => {
            this.resetProduct(params.get('productId'));
            return this.id ? this.productService.getById(this.id) : EMPTY;
          })
        )
        .subscribe((res) => {
          if (!res.data) return;
          this.product = res.data;
          if (this.product.id) this.recentProducts.add(this.product.id);
          if (this.product.variants?.length) {
            this.buildAttributeGroups();
            this.selectVariant(this.product.variants[0]);
          }
          this.loadSimilarProducts();
        })
    );
  }

  private resetProduct(id: string | null): void {
    this.id = id;
    this.product = new ProductResult();
    this.item = new CartItem();
    this.selectedVariant = null;
    this.selectedByGroup.clear();
    this.attributeGroups = [];
    this.similarProducts = [];
    this.currentRating = 0;
    this.activeImage = 0;
  }

  private loadSimilarProducts(): void {
    const { id, productCategoryId } = this.product;
    if (!productCategoryId) return;

    const filter = new ProductFilter();
    filter.productCategoryId = productCategoryId;
    filter.pageSize = SIMILAR_PRODUCTS_COUNT + 1; // واحد زيادة لأن المنتج نفسه قد يرجع معهم
    this.subscribe(
      this.productService.getAll(filter).subscribe((res) => {
        if (this.product.id !== id) return;
        this.similarProducts = (res.items ?? [])
          .filter((p) => p.id !== id)
          .slice(0, SIMILAR_PRODUCTS_COUNT);
      })
    );
  }

  get images(): ProductImage[] {
    return this.product.productImages ?? [];
  }

  imageAlt(index: number): string {
    const name = this.product.name?.local ?? '';
    return index === 0
      ? name
      : `${name} - ${this.translate.instant('product.image-number', { n: index + 1 })}`;
  }

  showImage(index: number): void {
    if (index < 0 || index >= this.images.length) return;
    this.activeImage = index;
    this.gallery?.nativeElement.swiper?.slideTo(index);
  }

  onSlideChange(): void {
    this.activeImage =
      this.gallery?.nativeElement.swiper?.activeIndex ?? this.activeImage;
  }

  openLightbox(index: number): void {
    this.showImage(index);
    this.lightboxOpen = true;
    this.lightbox.nativeElement.showModal();
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.lightbox.nativeElement) {
      this.lightbox.nativeElement.close();
    }
  }

  onLightboxKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const forwardKey =
      document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    this.showImage(this.activeImage + (event.key === forwardKey ? 1 : -1));
  }

  get discountPercent(): number {
    const { price = 0, priceBeforeDiscount = 0 } = this.selectedVariant ?? {};
    return priceBeforeDiscount && priceBeforeDiscount > price
      ? Math.round((1 - price / priceBeforeDiscount) * 100)
      : 0;
  }

  get outOfStock(): boolean {
    return !!this.selectedVariant && this.selectedVariant.availableStock <= 0;
  }

  get total(): number {
    return this.item.quantity * (this.selectedVariant?.price ?? 0);
  }

  /** تقييم المستخدم إن قيّم الآن، وإلا متوسط المنتج */
  get shownRating(): number {
    return this.currentRating || Math.round(this.product.averageRating);
  }

  /** المنتج محمّل وما إله أي سعر مدخّل */
  get hasNoPrice(): boolean {
    return !!this.product.id && !this.product.variants?.length;
  }

  get inquiryUrl(): string {
    const message = this.translate.instant('product.whatsapp-message', {
      name: this.product.name?.local ?? '',
      url: window.location.href,
    });
    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  }

  buildAttributeGroups(): void {
    const groups = new Map<string, AttributeGroup>();
    for (const variant of this.product.variants ?? []) {
      for (const attr of variant.attributes ?? []) {
        const groupId = attr.keyAttributeId ?? attr.keyAttributeValueId;
        const name = attr.keyAttributeName?.local ?? '';
        const value = attr.value?.local ?? '';
        if (!groupId || !value) continue;

        if (!groups.has(groupId)) {
          groups.set(groupId, { keyAttributeId: groupId, name, values: [] });
        }
        const group = groups.get(groupId)!;
        const inStock = variant.availableStock > 0;
        const option = group.values.find((v) => v.value === value);
        if (option) {
          // متوفر إذا كان أي نوع يحمل هذه القيمة متوفراً
          option.available ||= inStock;
        } else {
          group.values.push({ value, available: inStock });
        }
      }
    }
    this.attributeGroups = [...groups.values()];
  }

  /** يختار النوع الأقرب لاختيارات الزبون الحالية من بين الأنواع التي تحمل القيمة */
  selectAttributeValue(groupId: string, value: string): void {
    let best: ProductVariantResult | null = null;
    let bestScore = -1;
    for (const variant of this.product.variants ?? []) {
      const values = this.attributeValues(variant);
      if (values.get(groupId) !== value) continue;

      let score = variant.availableStock > 0 ? 0.5 : 0;
      for (const [id, selected] of this.selectedByGroup) {
        if (id !== groupId && values.get(id) === selected) score++;
      }
      if (score > bestScore) {
        best = variant;
        bestScore = score;
      }
    }
    if (best) this.selectVariant(best);
  }

  private attributeValues(variant: ProductVariantResult): Map<string, string> {
    const values = new Map<string, string>();
    for (const attr of variant.attributes ?? []) {
      const groupId = attr.keyAttributeId ?? attr.keyAttributeValueId;
      if (groupId && attr.value?.local) values.set(groupId, attr.value.local);
    }
    return values;
  }

  selectVariant(variant: ProductVariantResult) {
    this.selectedVariant = variant;
    this.selectedByGroup = this.attributeValues(variant);
    this.item.quantity = Math.max(
      1,
      Math.min(this.item.quantity, variant.availableStock)
    );
  }

  increment() {
    if (
      this.selectedVariant &&
      this.item.quantity < this.selectedVariant.availableStock
    ) {
      this.item.quantity++;
    }
  }

  decrement() {
    if (this.item.quantity > 1) {
      this.item.quantity--;
    }
  }

  addToCart() {
    if (!this.selectedVariant) {
      this.notificationService.showWarning(
        this.translate.instant('general.select-variant'),
        this.translate.instant('general.error')
      );
      return;
    }

    if (this.selectedVariant.availableStock <= 0) {
      this.notificationService.showWarning(
        this.translate.instant('general.out-of-stock'),
        this.translate.instant('general.error')
      );
      return;
    }

    this.item.product.id = this.product.id;
    this.item.product.name = this.product.name;
    this.item.product.productImages = this.product.productImages;
    this.item.productVariantId = this.selectedVariant.id!;
    this.item.productVariant = this.selectedVariant;

    this.cartService.addItem(this.item);
    this.notificationService.showSuccess(
      this.translate.instant('cart.add-to-cart'),
      this.translate.instant('general.success')
    );
    this.item = new CartItem();
    this.spinnerService.openSideCart();
  }

  rate(stars: number) {
    this.authService.runWithAuth(() => {
      this.submitRating(stars);
    });
  }

  private submitRating(stars: number) {
    this.currentRating = stars;
    this.productService.addOrUpdateRating(this.id!, stars).subscribe({
      next: (res) => {
        this.product.averageRating = res.data ?? 0;
      },
      error: (err) => console.error('Rating failed', err),
    });
  }
}

export interface AttributeGroup {
  keyAttributeId: string;
  name: string;
  values: AttributeValueOption[];
}

export interface AttributeValueOption {
  value: string;
  available: boolean;
}
