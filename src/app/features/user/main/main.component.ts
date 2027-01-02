import { Component, inject, OnInit } from '@angular/core';
import { BaseComponent } from '@core/base/base-component';
import { ALL_ITEMS } from '@models/filter-base';
import { ProductFilter, ProductResult } from '@models/product';
import { ProductCategoryFilter, ProductCategoryResult } from '@models/product-category';
import { OrderByEnum } from '@shared/Enum/order-by-enum';
import { canBuy, discountPercent } from '@shared/helpers/product-price.helper';
import { ProductCategoryService } from '@shared/services/product-category.service';
import { ProductService } from '@shared/services/product.service';
import { RecentProductsService } from '@shared/services/recent-products.service';
import { catchError, forkJoin, of } from 'rxjs';

const ROW_SIZE = 5;
const MAX_CATEGORIES = 8;
/** أقل من ذلك لا يكفي ليسمى "الأكثر مبيعاً" */
const MIN_BEST_SELLERS = 3;

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
  standalone: false,
})
export class MainComponent extends BaseComponent implements OnInit {
  private productService = inject(ProductService);
  private productCategoryService = inject(ProductCategoryService);
  private recentProducts = inject(RecentProductsService);

  categories: ProductCategoryResult[] = [];
  bestSellers: ProductResult[] = [];
  offers: ProductResult[] = [];
  newest: ProductResult[] = [];
  recent: ProductResult[] = [];

  readonly orderSteps = [
    { icon: 'fa-solid fa-gift', key: 'choose' },
    { icon: 'fa-solid fa-calendar-check', key: 'schedule' },
    { icon: 'fa-solid fa-camera', key: 'preview' },
  ];

  ngOnInit(): void {
    this.subscribe(
      this.productService
        .getBestSellers()
        .pipe(catchError(() => of(null)))
        .subscribe((res) => {
          const products = res?.data ?? [];
          this.bestSellers = products.length >= MIN_BEST_SELLERS ? products : [];
        }),
    );

    const products = new ProductFilter();
    products.pageSize = ALL_ITEMS;
    products.orderBy = OrderByEnum.Desc; // الأحدث أولاً
    const categories = new ProductCategoryFilter();
    categories.pageSize = ALL_ITEMS;

    // طلب واحد للمنتجات يغذي كل سكشنز المنتجات. إذا فشل أحد الطلبين يظهر الآخر
    this.subscribe(
      forkJoin({
        products: this.productService.getAll(products).pipe(catchError(() => of(null))),
        categories: this.productCategoryService
          .getAll(categories)
          .pipe(catchError(() => of(null))),
      }).subscribe(({ products, categories }) => {
        const items = products?.items ?? [];
        const available = items.filter(canBuy);

        this.newest = available.slice(0, ROW_SIZE);
        this.offers = available
          .filter((p) => discountPercent(p.variants) > 0)
          .sort((a, b) => discountPercent(b.variants) - discountPercent(a.variants))
          .slice(0, ROW_SIZE);
        this.recent = this.recentProducts.ids
          .map((id) => items.find((p) => p.id === id))
          .filter((p) => !!p)
          .slice(0, ROW_SIZE);
        this.categories = this.categoriesToShow(categories?.items ?? [], items);
      }),
    );
  }

  /**
   * أقسام لها صورة وفيها منتجات، حتى لا يفتح الزبون قسماً فارغاً.
   * رقم القسم الرئيسي يأتي من المنتج، لأن قائمة الأقسام الفرعية ترجعه فارغاً.
   */
  private categoriesToShow(
    categories: ProductCategoryResult[],
    products: ProductResult[],
  ): ProductCategoryResult[] {
    const parents = new Map(
      products.map((p) => [p.productCategoryId, p.productCategory?.categoryId]),
    );
    return categories
      .map((c) => ({ ...c, categoryId: parents.get(c.id) }))
      .filter((c) => c.categoryId && c.images?.[0]?.guidName)
      .slice(0, MAX_CATEGORIES);
  }
}
