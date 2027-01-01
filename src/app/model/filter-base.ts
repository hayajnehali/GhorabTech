import { OrderByEnum } from "@shared/Enum/order-by-enum";

/**
 * لتحميل القائمة كاملة في القوائم المنسدلة. هذا أكبر حجم صفحة يقبله الـ API،
 * أما الصفر فيعتبره 10 عناصر فقط.
 */
export const ALL_ITEMS = 100;

export class FilterBase {
    pageIndex:number=1
    pageSize:number=5 
    currentPage:number=1 
    sortBy?: string ;
    orderBy:OrderByEnum = OrderByEnum.Asc; 
    constructor(){
        this.pageIndex=1
        this.pageSize=5
        this.currentPage=1
    }
}