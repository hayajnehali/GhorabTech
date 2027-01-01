import { Directive, inject, signal, ViewChild } from '@angular/core';
import { ServiceBase } from '@shared/services/base.service';
import { BaseComponent } from './base-component';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { FilterBase } from '@models/filter-base';
import { OrderByEnum } from '@shared/Enum/order-by-enum';
import { PagedResult } from '@models/results/search-filter';
import { NgForm } from '@angular/forms';

@Directive()
export abstract class BaseListComponent<
  TData,
  TResult,
  Filter extends FilterBase,
> extends BaseComponent {
  dataSource = new MatTableDataSource<TResult>();
  displayedColumns: string[] = [];
  filter: Filter = {} as Filter;
  loading = false;
  totalNumberOf: number = 0;
  pageSizeOptions: number[] = [5, 10, 20, 40, 80, 100];
  orderBy = OrderByEnum;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataEntity: PagedResult<TResult>;
  readonly fields: any;
  filterVisible = signal(true);
  @ViewChild('myForm') myForm!: NgForm;

  constructor(
    protected service: ServiceBase<TData, TResult, Filter>,
    protected filterT: new () => Filter,
  ) {
    super();
    this.filter = new filterT();
    this.fields = this.createFields<TResult>();
  }
  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  loadData(): void {
    this.loading = false;
    const sub = this.service.getAll(this.filter).subscribe({
      next: (data) => {
        if (data.items) this.dataEntity = data;
        if (data.items) this.dataSource.data = data.items;
        this.totalNumberOf = data.totalCount;
        this.loading = true;
      },
      complete: () => {
        this.processAfterComplete();
      },
      error: (err) => {},
    });
    this.subscribe(sub);
  }
  processAfterComplete() {}

  /** الحذف لكل القوائم: تأكيد ثم حذف ثم تحديث القائمة */
  delete(id: string) {
    if (!confirm(this.translate.instant('general.confirm-delete'))) return;

    const sub = this.service.delete(id).subscribe({
      next: () => {
        this.notificationService.showSuccess();
        this.loadData();
      },
      error: (err) => this.notificationService.showError(err),
    });
    this.subscribe(sub);
  }
  
  onPageChange(event: PageEvent) {
    this.filter.pageIndex = event.pageIndex + 1;
    this.filter.pageSize = event.pageSize;
    this.loadData();
  }
  get hasData(): boolean {
    return this.dataSource?.data?.length > 0;
  }
  goBack() {
    this.router.navigate(['../'], { relativeTo: this.activatedRoute });
  }

  search() {
    if (this.myForm && this.myForm.invalid) {
      this.myForm.control.markAllAsTouched();
      return;
    }
    this.filter.pageIndex = 1; // النتائج الجديدة تبدأ من أول صفحة
    this.loadData();
  }
  reset() {
    this.filter = new this.filterT();
    this.loadData();
  }

  onSort(sortBy: string, orderBy: OrderByEnum) {
    this.filter.sortBy = sortBy;
    this.filter.orderBy = orderBy;
    this.filter.pageIndex = 1;
    this.loadData();
  }

  toggleFilter(): void {
    this.filterVisible.update((v) => !v);
  }
  createFields<TResult>() {
    return new Proxy({} as Record<keyof TResult, keyof TResult>, {
      get: (_, key) => key,
    });
  }
}
