import { getDiscount } from '../../lib/product-price';
import styles from './ProductPrice.module.css';

type ProductPriceProps = {
  price: number;
  originalPrice?: number | null;
};

const money = (value: number) => 'Rs. ' + value.toLocaleString('en-NP');

export default function ProductPrice({ price, originalPrice }: ProductPriceProps) {
  const discount = getDiscount(price, originalPrice);

  return (
    <span className={styles.prices}>
      <strong className={discount ? styles.sale : styles.regular}>
        {money(price)}
      </strong>
      {discount && (
        <>
          <del className={styles.original} aria-label={`Original price ${money(discount.originalPrice)}`}>
            {money(discount.originalPrice)}
          </del>
          <span className={styles.badge}>
            {discount.percentage > 0 ? `-${discount.percentage}%` : 'Sale'}
          </span>
        </>
      )}
    </span>
  );
}
