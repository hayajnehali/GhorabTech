import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationError, Router } from '@angular/router';
import { filter } from 'rxjs';

declare global {
  interface Window {
    /** معرّفة في index.html حتى تعمل ولو لم يبدأ Angular */
    loadNewVersion?: (url?: string) => void;
  }
}

/** رسالة كروم وفايرفوكس، ثم سفاري */
const MISSING_FILE = /dynamically imported module|importing a module script failed/i;

/**
 * كل نشر يحذف ملفات النسخة السابقة. من كان فاتحاً الموقع وقت النشر وضغط رابطاً
 * ملفه محذوف، تُفتح له الصفحة نفسها من النسخة الجديدة.
 */
export function openNewVersionOnMissingFile(): void {
  const router = inject(Router);
  const location = inject(Location);

  router.events
    .pipe(
      filter((event) => event instanceof NavigationError),
      filter((event) => MISSING_FILE.test(String(event.error?.message))),
      takeUntilDestroyed(),
    )
    .subscribe((event) => {
      const path = location.prepareExternalUrl(event.url);
      window.loadNewVersion?.(new URL(path, document.baseURI).href);
    });
}

/** رمز النسخة من اسم ملف main، حتى لا تُقرأ ترجمة قديمة محفوظة مع نسخة جديدة */
export function versionQuery(): string {
  const main = document.querySelector<HTMLScriptElement>('script[src*="main-"]');
  const version = main?.src.match(/main-(\w+)\.js/)?.[1];
  return version ? `?v=${version}` : '';
}
