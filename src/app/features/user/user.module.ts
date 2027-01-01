import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainComponent } from './main/main.component';
import { SliderHomeComponent } from './layout/slider-home/slider-home.component';
import { ProductService } from '@shared/services/product.service';
import { SharedModule } from '@shared/shared.module';
import { UserLayOutComponent } from './layout/user-layout/user-layout.component';
import { UserRoutingModule } from './user-routing.module';
import { SectionProductComponent } from './Product/section-product/section-product.component';
import { ServiceBase } from '@shared/services/base.service';
import { InquiriesSectionComponent } from './user-shared-section/inquiries-section/inquiries-section.component';
import { ReviewsSectionComponent } from './user-shared-section/reviews-section/reviews-section.component';
import { FooterComponent } from '@shared/component/footer/footer.component';
import { ImageComponent } from '@shared/component/img/image/image.component';
import { CategoryModule } from './category/category.module';
import { CategorySectionComponent } from './user-shared-section/category-section/category-section.component';
import { CardSidenavComponent } from './layout/card-sidenav/card-sidenav.component';
import { CartViewComponent } from './cart/cart-view/cart-view.component';
import { PaymentComponent } from './payment/payment.component';
import { RegistrationComponent } from '@shared/component/registration/registration.component';
import { TopBarComponent } from '@shared/component/top-header/top-bar.component';
import { LoginLogoutButtonComponent } from '@shared/component/login-logout-button/login-logout-button.component';
import { LanguageButtonComponent } from '@shared/component/language-button/language-button.component';
import { NavbarComponent } from '@shared/component/navbar/navbar.component';
import { register } from 'swiper/element/bundle';
import { FormErrorComponent } from "@shared/component/form-error/form-error.component";
import { MyCartListComponent } from './cart/my-cart-list/my-cart-list.component';
import { OrderConfirmationComponent } from './order-confirmation/order-confirmation.component';
import { SearchComponent } from "./user-shared-section/search/search.component";
import { CartItemListComponent } from './cart/cart-item-list/cart-item-list.component';
import { NoDataComponent } from '@shared/component/no-data/no-data.component';
import { TimeFormatPipe } from "../../shared/pipe/time-format.pipe";
import { ProductCollectionSectionComponent } from './user-shared-section/product-collection-section/product-collection-section.component';
register();

@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    MainComponent,
    SliderHomeComponent,
    UserLayOutComponent,
    SectionProductComponent,
    CardSidenavComponent,
    CartViewComponent,
    PaymentComponent,
    MyCartListComponent,
    CartItemListComponent,
    OrderConfirmationComponent,
  ],
  imports: [
    CommonModule,
    UserRoutingModule,
    SharedModule,
    ImageComponent,
    InquiriesSectionComponent,
    ReviewsSectionComponent,
    FooterComponent,
    CategoryModule,
    CategorySectionComponent,
    ProductCollectionSectionComponent,
    RegistrationComponent,
    TopBarComponent,
    LoginLogoutButtonComponent,
    LanguageButtonComponent,
    NavbarComponent,
    FormErrorComponent,
    SearchComponent,
    NoDataComponent,
    TimeFormatPipe,
  ],
  providers: [ServiceBase, ProductService],
})
export class UserModule {}
