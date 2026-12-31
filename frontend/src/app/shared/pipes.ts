import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';
import { Product } from '../core/models';
import { finalPrice, toSlug } from '../core/utils';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

@Pipe({ name: 'rupees', standalone: true })
export class RupeesPipe implements PipeTransform {
  transform(value: number): string {
    return rupees.format(value);
  }
}

@Pipe({ name: 'finalPrice', standalone: true })
export class FinalPricePipe implements PipeTransform {
  transform(product: Product): number {
    return finalPrice(product);
  }
}

/** Adds the API address to local images. Full addresses (old Cloudinary images) stay as they are. */
@Pipe({ name: 'imageUrl', standalone: true })
export class ImageUrlPipe implements PipeTransform {
  transform(path: string | undefined): string {
    if (!path) return '';
    return path.startsWith('/') ? environment.apiUrl + path : path;
  }
}

@Pipe({ name: 'slug', standalone: true })
export class SlugPipe implements PipeTransform {
  transform(item: { _id: string; name: string }): string {
    return toSlug(item.name, item._id);
  }
}
