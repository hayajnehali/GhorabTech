import { Component, HostListener } from '@angular/core';
import { ParamMap, Params } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { LocalizedString } from '@core/base/localized-string ';
import { Product, ProductFilter, ProductResult } from '@models/product';
import { OrderByEnum } from '@shared/Enum/order-by-enum';
import { ProductService } from '@shared/services/product.service';
import { catchError, combineLatest, debounceTime, EMPTY, switchMap } from 'rxjs';

interface SortOption {
  key: string;
  label: string;
  icon: string;
  sortBy?: string;
  orderBy: OrderByEnum;
}

interface PriceRange {
  label: string;
  min: number | null;
  max: number | null;
}

const PAGE_SIZES = [20, 40, 80];

/**
 * منتجات قسم فرعي أو قسم رئيسي كامل أو نتائج البحث.
 * الترتيب والسعر والصفحة محفوظة في الرابط، فتبقى عند الرجوع أو مشاركة الرابط.
 */
@Component({
  selector: 'app-product-section',
  templateUrl: './product-section.component.html',
  styleUrl: './product-section.component.scss',
  standalone: false,
})
export class ProductSectionComponent extends BaseListComponent<
  Product,
  ProductResult,
  ProductFilter
> {
  readonly sortOptions: SortOption[] = [
    { key: 'price-asc', label: 'sort.price-asc', icon: 'fa-arrow-down-1-9', sortBy: 'price', orderBy: OrderByEnum.Asc },
    { key: 'price-desc', label: 'sort.price-desc', icon: 'fa-arrow-down-9-1', sortBy: 'price', orderBy: OrderByEnum.Desc },
    { key: 'newest', label: 'sort.newest', icon: 'fa-clock', orderBy: OrderByEnum.Desc },
    { key: 'name-asc', label: 'general.A-Z', icon: 'fa-arrow-down-a-z', sortBy: 'name', orderBy: OrderByEnum.Asc },
    { key: 'name-desc', label: 'general.Z-A', icon: 'fa-arrow-down-z-a', sortBy: 'name', orderBy: OrderByEnum.Desc },
  ];
  readonly priceRanges: PriceRange[] = [
    { label: 'price-filter.up-to', min: null, max: 20 },
    { label: 'price-filter.between', min: 20, max: 50 },
    { label: 'price-filter.from', min: 50, max: null },
  ];

  sortMenuOpen = false;
  activeSort: SortOption | null = null;
  loaded = false;
  minInput: number | null = null;
  maxInput: number | null = null;
  categoryName?: LocalizedString;
  subCategoryName?: LocalizedString;
  private routeKey = '';

  constructor(readonly productService: ProductService) {
    super(productService, ProductFilter);
    this.pageSizeOptions = PAGE_SIZES;
  }

  override ngOnInit(): void {
    this.subscribe(
      combineLatest([
        this.activatedRoute.paramMap,
        this.activatedRoute.queryParamMap,
      ])
        .pipe(
          debounceTime(0), // المسار والاستعلام يتغيران معاً، فيكفي طلب واحد
          switchMap(([params, query]) => {
            this.readUrl(params, query);
            return this.productService
              .getAll(this.filter)
              .pipe(catchError(() => EMPTY));
          })
        )
        .subscribe((result) => {
          this.dataEntity = result;
          this.dataSource.data = result.items ?? [];
          this.totalNumberOf = result.totalCount;
          this.loaded = true;

          const category = this.dataSource.data[0]?.productCategory;
          if (category) {
            this.subCategoryName = category.name;
            this.categoryName = category.category?.name;
          }
        })
    );
  }

  private readUrl(params: ParamMap, query: ParamMap): void {
    const filter = new ProductFilter();
    filter.productCategoryId = params.get('productCategoryId');
    filter.name = params.get('nameOfProduct');
    filter.categoryId = params.get('id');

    // عند الانتقال لقسم آخر تُمسح نتائج القسم السابق
    const routeKey = [filter.categoryId, filter.productCategoryId, filter.name].join('|');
    if (routeKey !== this.routeKey) {
      this.routeKey = routeKey;
      this.loaded = false;
      this.dataSource.data = [];
      this.totalNumberOf = 0;
      this.categoryName = this.subCategoryName = undefined;
    }

    this.activeSort =
      this.sortOptions.find((o) => o.key === query.get('sort')) ?? null;
    if (this.activeSort) {
      filter.sortBy = this.activeSort.sortBy;
      filter.orderBy = this.activeSort.orderBy;
    }

    filter.minPrice = this.minInput = this.toPrice(query.get('min'));
    filter.maxPrice = this.maxInput = this.toPrice(query.get('max'));

    const size = Number(query.get('size'));
    filter.pageSize = PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0];
    const page = Number(query.get('page'));
    filter.pageIndex = Number.isInteger(page) && page > 0 ? page : 1;
    this.filter = filter;
  }

  private toPrice(value: string | number | null): number | null {
    if (value === null || value === '') return null;
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : null;
  }

  private updateUrl(queryParams: Params): void {
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }

  get fromSearch(): boolean {
    return !!this.filter.name;
  }

  get hasPriceFilter(): boolean {
    return this.filter.minPrice != null || this.filter.maxPrice != null;
  }

  isActiveRange(range: PriceRange): boolean {
    return (
      this.hasPriceFilter &&
      range.min === this.filter.minPrice &&
      range.max === this.filter.maxPrice
    );
  }

  selectRange(range: PriceRange): void {
    if (this.isActiveRange(range)) this.clearPrice();
    else this.setPrice(range.min, range.max);
  }

  applyCustomPrice(): void {
    let min = this.toPrice(this.minInput);
    let max = this.toPrice(this.maxInput);
    if (min !== null && max !== null && min > max) [min, max] = [max, min];
    this.minInput = min;
    this.maxInput = max;
    this.setPrice(min, max);
  }

  clearPrice(): void {
    this.minInput = this.maxInput = null;
    this.setPrice(null, null);
  }

  private setPrice(min: number | null, max: number | null): void {
    this.updateUrl({ min, max, page: null });
  }

  selectSort(option: SortOption): void {
    this.sortMenuOpen = false;
    this.updateUrl({ sort: option.key, page: null });
  }

  override onPageChange(event: PageEvent): void {
    this.updateUrl({
      page: event.pageIndex > 0 ? event.pageIndex + 1 : null,
      size: event.pageSize === PAGE_SIZES[0] ? null : event.pageSize,
    });
  }

  toggleSortMenu(): void {
    this.sortMenuOpen = !this.sortMenuOpen;
  }

  @HostListener('document:keydown.escape')
  closeSortMenu(): void {
    this.sortMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!(event.target as HTMLElement)?.closest('.sort-nav')) {
      this.sortMenuOpen = false;
    }
  }
}
