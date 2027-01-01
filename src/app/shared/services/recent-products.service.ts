import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage-service.service';

const KEY = 'recentProducts';
const MAX = 10;

/** المنتجات التي فتحها الزبون. الأرقام فقط، وتبقى على جهازه ولا تُرسل للـ API */
@Injectable({ providedIn: 'root' })
export class RecentProductsService {
  private storage = inject(LocalStorageService);

  get ids(): string[] {
    const ids = this.storage.get<string[]>(KEY);
    return Array.isArray(ids) ? ids : [];
  }

  add(id: string): void {
    this.storage.set(KEY, [id, ...this.ids.filter((x) => x !== id)].slice(0, MAX));
  }
}
