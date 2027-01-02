import { HttpClient } from '@angular/common/http';
import { inject, Inject, Injectable } from '@angular/core';
import { environment } from '@shared/environment/environment';
import { BASE_URL, ServiceBase } from '@shared/services/base.service';
import { Observable, throwError } from 'rxjs'; 
import { Result } from '@models/results/result';
import { PagedResult } from '@models/results/search-filter';
import { apiName } from '@shared/Enum/api-name'; 
import { ProductCollectionFilter, ProductCollectionRequest, ProductCollectionResponse } from '@models/product-collection.model';
@Injectable({
  providedIn: 'root',
})
export class ProductCollectionService extends ServiceBase<
  ProductCollectionRequest,
  ProductCollectionResponse,
  ProductCollectionFilter
> {
  constructor(http: HttpClient) {
    super(http, apiName.ProductCollection);
  }
  // create(item: ProductCollectionRequest): Observable<Result<ProductCollectionResponse>> {
  //   return this.http.post<Result<ProductCollectionResponse>>(this.baseUrl + '/create', item);
  // }

  // getById(id: string): Observable<Result<ProductCollectionResponse>> {
  //   return this.http.get<Result<ProductCollectionResponse>>(this.baseUrl + '/get-by-id/' + id);
  // }

  /** للأدمن: كل المجموعات ومنها المخفية. أما getAll فللمتجر ويرجع الظاهرة فقط */
  getAllForAdmin(filter: ProductCollectionFilter): Observable<PagedResult<ProductCollectionResponse>> {
    return this.http.get<PagedResult<ProductCollectionResponse>>(this.baseUrl + '/admin/getall', {
      params: this.buildHttpParams(filter),
    });
  }

  /** للزبون: المناسبة الظاهرة فقط، وبدون تسجيل دخول */
  getForStore(id: string): Observable<Result<ProductCollectionResponse>> {
    return this.http.get<Result<ProductCollectionResponse>>(this.baseUrl + '/store/' + id);
  }

  activate(id: string): Observable<Result<ProductCollectionResponse>> {
    return this.http.put<Result<ProductCollectionResponse>>(this.baseUrl + '/activate/' + id, {});
  }

  deactivate(id: string): Observable<Result<ProductCollectionResponse>> {
    return this.http.put<Result<ProductCollectionResponse>>(this.baseUrl + '/deactivate/' + id, {});
  }
}
